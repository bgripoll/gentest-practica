'use strict';
$('loginForm').onsubmit=e=>{e.preventDefault();action(async()=>{requireOk(await ensureDb().auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value}));clearMode();await refresh()})};
$('signup').onclick=()=>{if(!signupAllowed())return;message('');$('regEmail').value=$('email').value.trim();$('regPassword').value='';$('regConfirm').value='';show('register')};
$('backLogin').onclick=()=>{message('');show('auth')};
$('registerForm').onsubmit=e=>{e.preventDefault();action(async()=>{
 const first_name=$('regName').value.trim(),last_name=$('regSurname').value.trim(),dni=$('regDni').value.trim().toUpperCase(),birth_date=$('regBirth').value,phone=$('regPhone').value.trim(),email=$('regEmail').value.trim(),password=$('regPassword').value,confirmPassword=$('regConfirm').value;
 if(!first_name||!last_name||!dni||!birth_date||!phone||!email)throw Error('Debes completar todos los datos personales.');
 if(!/^(?:[0-9]{8}[A-Z]|[XYZ][0-9]{7}[A-Z])$/.test(dni))throw Error('El formato del DNI/NIE no es válido.');
 const birthday=new Date(birth_date+'T12:00:00');if(Number.isNaN(birthday.getTime())||birthday>new Date())throw Error('La fecha de nacimiento no es válida.');
 if(phone.replace(/\D/g,'').length<9)throw Error('Introduce un teléfono válido.');
 if(password.length<8)throw Error('La contraseña debe tener al menos 8 caracteres.');
 if(password!==confirmPassword)throw Error('Las contraseñas no coinciden.');
 releaseAuthGuard(email,'signup');
 const result=requireOk(await ensureDb().auth.signUp({email,password,options:{emailRedirectTo:releaseConfig.siteUrl,data:{first_name,last_name,dni,birth_date,phone,full_name:first_name+' '+last_name}}}));
 if(result.session)await ensureDb().auth.signOut();
 $('email').value=email;$('password').value='';show('auth');message('Solicitud de registro enviada. Comprueba tu correo para confirmar la dirección si se solicita. Después, el administrador deberá autorizar tu cuenta.');
})};
$('reset').onclick=()=>action(async()=>{const email=$('email').value.trim();if(!email)throw Error('Escribe primero tu correo electrónico.');releaseAuthGuard(email,'recovery');requireOk(await ensureDb().auth.resetPasswordForEmail(email,{redirectTo:releaseConfig.siteUrl}));message('Si existe una cuenta con ese correo, recibirás instrucciones para recuperar la contraseña.')});
$('logout').onclick=()=>action(async()=>{if(window.gtpF6)await window.gtpF6.stop();requireOk(await ensureDb().auth.signOut());clearMode();user=null;profile=null;message('Sesión cerrada.');await refresh()});$('refresh').onclick=()=>action(refresh);$('start').onclick=()=>action(start);$('startReview').onclick=()=>action(()=>launchStudent('review'));$('startErrors').onclick=()=>action(()=>launchStudent('errors'));$('scope').onchange=updateTopicPickers;$('practiceBank').onchange=updateTopicPickers;$('errorsBank').onchange=updateTopicPickers;document.querySelectorAll('[data-student-tab]').forEach(b=>b.onclick=()=>studentTab(b.dataset.studentTab));$('next').onclick=()=>action(next);$('leave').onclick=()=>action(leave);$('back').onclick=()=>action(refresh);$('import').onclick=()=>action(importQuestions);$('adminHome').onclick=()=>{adminDemo=true;preview=false;show('home')};$('returnAdmin').onclick=()=>{if(profile?.role!=='admin')return;preview=false;adminDemo=false;show('admin');adminTab('summary')};document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>adminTab(b.dataset.tab));$('createBank').onclick=()=>action(async()=>{const name=$('bankName').value.trim();if(!name)throw Error('Escribe el nombre del banco.');requireOk(await ensureDb().from('banks').insert({name,description:$('bankDesc').value.trim()||null}));$('bankName').value='';$('bankDesc').value='';await loadAdmin()});$('runLab').onclick=()=>action(()=>launchPreview('labBank','labCount'));

$('refreshDashboard').onclick=()=>action(loadDashboard);

$('enterAdmin').onclick=()=>action(()=>window.gtpEnterAdmin());$('enterStudent').onclick=()=>action(enterStudentMode);
