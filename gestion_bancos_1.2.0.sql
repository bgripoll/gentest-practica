BEGIN;
ALTER TABLE public.questions ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE public.import_batches ADD COLUMN IF NOT EXISTS duplicate_count integer NOT NULL DEFAULT 0;
ALTER TABLE public.import_batches ADD COLUMN IF NOT EXISTS invalid_count integer NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS questions_import_batch_idx ON public.questions(import_batch_id);
DROP POLICY IF EXISTS "Administradores leen todas las preguntas" ON public.questions;
CREATE POLICY "Administradores leen todas las preguntas" ON public.questions FOR SELECT TO authenticated USING (public.is_admin());
CREATE OR REPLACE FUNCTION public.gtp_bank_action(b uuid, ids uuid[], op text, target uuid DEFAULT NULL) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE n integer; t text;
BEGIN
 IF NOT public.is_admin() THEN RAISE EXCEPTION 'No autorizado'; END IF;
 IF op='move' THEN SELECT name INTO t FROM public.bank_topics WHERE id=target AND bank_id=b; IF NOT FOUND THEN RAISE EXCEPTION 'Tema inválido'; END IF;
 UPDATE public.questions SET topic_id=target,topic=t WHERE bank_id=b AND id=ANY(ids) AND deleted_at IS NULL;
 ELSIF op='batch' THEN IF NOT EXISTS(SELECT 1 FROM public.import_batches WHERE id=target AND bank_id=b) THEN RAISE EXCEPTION 'Lote inválido'; END IF;
 UPDATE public.questions SET import_batch_id=target WHERE bank_id=b AND id=ANY(ids) AND import_batch_id IS NULL;
 ELSIF op='purge' THEN
 LOCK TABLE public.answers,public.question_progress IN SHARE ROW EXCLUSIVE MODE;
 DELETE FROM public.questions q WHERE q.bank_id=b AND q.id=ANY(ids) AND q.deleted_at IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.answers a WHERE a.question_id=q.id) AND NOT EXISTS(SELECT 1 FROM public.question_progress p WHERE p.question_id=q.id);
 ELSIF op='trash' THEN UPDATE public.questions SET active=false,deleted_at=now() WHERE bank_id=b AND id=ANY(ids) AND deleted_at IS NULL;
 ELSIF op='restore' THEN UPDATE public.questions SET active=false,deleted_at=NULL WHERE bank_id=b AND id=ANY(ids) AND deleted_at IS NOT NULL;
 ELSIF op IN ('activate','deactivate') THEN UPDATE public.questions SET active=(op='activate') WHERE bank_id=b AND id=ANY(ids) AND deleted_at IS NULL;
 ELSE RAISE EXCEPTION 'Operación inválida'; END IF;
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n;
END;$$;
REVOKE ALL ON FUNCTION public.gtp_bank_action(uuid,uuid[],text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.gtp_bank_action(uuid,uuid[],text,uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.gtp_rename_topic(b uuid,t uuid,new_name text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN IF NOT public.is_admin() THEN RAISE EXCEPTION 'No autorizado'; END IF;
 UPDATE public.bank_topics SET name=new_name WHERE id=t AND bank_id=b;
 IF NOT FOUND THEN RAISE EXCEPTION 'Tema inexistente'; END IF;
 UPDATE public.questions SET topic=new_name WHERE bank_id=b AND topic_id=t;
END;$$;
REVOKE ALL ON FUNCTION public.gtp_rename_topic(uuid,uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.gtp_rename_topic(uuid,uuid,text) TO authenticated;
-- Conservar el contenido original de preguntas ya contestadas: crear una revisión nueva.
CREATE OR REPLACE FUNCTION public.gtp_save_question(b uuid,qid uuid,v jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE oldq public.questions%ROWTYPE; tid uuid; tn text; result uuid;
BEGIN
 IF NOT public.is_admin() THEN RAISE EXCEPTION 'No autorizado'; END IF;
 tid=(v->>'topic_id')::uuid; SELECT name INTO tn FROM public.bank_topics WHERE id=tid AND bank_id=b;
 IF NOT FOUND OR coalesce(v->>'correct_answer','') NOT IN ('A','B','C','D') OR EXISTS(SELECT 1 FROM unnest(ARRAY['question','option_a','option_b','option_c','option_d']) k WHERE coalesce(btrim(v->>k),'')='') THEN RAISE EXCEPTION 'Datos inválidos'; END IF;
 IF qid IS NOT NULL THEN SELECT * INTO oldq FROM public.questions WHERE id=qid AND bank_id=b AND deleted_at IS NULL FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Pregunta inexistente'; END IF;
 -- Siempre versionar cambios de contenido para no alterar respuestas históricas.
 IF (oldq.question,oldq.option_a,oldq.option_b,oldq.option_c,oldq.option_d,oldq.correct_answer,oldq.explanation) IS NOT DISTINCT FROM (v->>'question',v->>'option_a',v->>'option_b',v->>'option_c',v->>'option_d',v->>'correct_answer',v->>'explanation') THEN
 UPDATE public.questions SET topic=tn,topic_id=tid,active=(v->>'active')::boolean WHERE id=qid; RETURN qid; END IF;
 UPDATE public.questions SET active=false,deleted_at=now() WHERE id=qid;
 END IF;
 INSERT INTO public.questions(bank_id,topic_id,topic,question,option_a,option_b,option_c,option_d,correct_answer,explanation,active,import_batch_id) VALUES(b,tid,tn,v->>'question',v->>'option_a',v->>'option_b',v->>'option_c',v->>'option_d',v->>'correct_answer',v->>'explanation',(v->>'active')::boolean,oldq.import_batch_id) RETURNING id INTO result;
 RETURN result;
END;$$;
REVOKE ALL ON FUNCTION public.gtp_save_question(uuid,uuid,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.gtp_save_question(uuid,uuid,jsonb) TO authenticated;
COMMIT;
