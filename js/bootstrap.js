
'use strict';

// Release guard. No calls to the remote project until configuration is explicitly activated.

const releaseConfig = window.GTP_RELEASE || {};
let recoveryReady = false;

function publicReleaseKey(value) {
    const k = String(value || '').trim();

    if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(k)) return k;

    try {
        const p = k.split('.');
        if (
            p.length === 3 &&
            JSON.parse(
                atob(p[1].replace(/-/g, '+').replace(/_/g, '/'))
            ).role === 'anon'
        ) return k;
    } catch {}

    throw Error('Se requiere una clave pública anon o publishable.');
}

function releaseGuard(loc = location) {
    if (releaseConfig.enabled !== true) {
        throw Error('Publicación no activada. Contacta con la administración.');
    }

    const site = new URL(releaseConfig.siteUrl);
    const project = new URL(SUPABASE_PROJECT_URL);

    if (
        site.protocol !== 'https:' ||
        site.username ||
        site.password ||
        site.search ||
        site.hash ||
        !site.pathname.endsWith('/') ||
        loc.origin !== site.origin ||
        ![site.pathname, site.pathname + 'index.html'].includes(loc.pathname)
    ) {
        throw Error('Origen de publicación no autorizado.');
    }

    if (
        !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(project.origin) ||
        project.href !== project.origin + '/' ||
        project.username ||
        project.password
    ) {
        throw Error('Proyecto Supabase no válido.');
    }

    return publicReleaseKey(releaseConfig.publicKey);
}

function usableRelease() {
    try {
        releaseGuard();
        return true;
    } catch {
        return false;
    }
}

function signupAllowed() {
    return usableRelease() && releaseConfig.allowSignup === true;
}

function privacyAvailable() {
    try {
        const p = new URL(releaseConfig.privacyUrl);

        return (
            p.protocol === 'https:' &&
            !p.username &&
            !p.password
        );
    } catch {
        return false;
    }
}

function resetAllowed() {
    return usableRelease() &&
        releaseConfig.allowPasswordReset === true;
}

function releaseAuthGuard(email, type) {
    releaseGuard();

    if (type === 'signup' ? !signupAllowed() : !resetAllowed()) {
        throw Error('Esta operación todavía no está habilitada.');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''))) {
        throw Error('Introduce un correo electrónico válido.');
    }
}

function ensureDb() {
    if (!db) {
        const key = releaseGuard();

        if (!window.supabase?.createClient) {
            throw Error('No se ha cargado Supabase. Comprueba tu conexión.');
        }

        db = window.supabase.createClient(
            SUPABASE_PROJECT_URL,
            key,
            {
                auth: {
                    storageKey: 'gtp200-production-auth',
                    detectSessionInUrl: false,
                    flowType: 'implicit'
                }
            }
        );
    }

    return db;
}

function clearCallback() {
    window.history.replaceState(null, '', location.pathname);
}

async function init() {
    const active = usableRelease();

    $('releaseNotice').classList.toggle('hidden', active);
    $('login').disabled = !active;
    $('signup').disabled = !signupAllowed();
    $('reset').disabled = !resetAllowed();

    const privacy = $('privacyLink');

    if (privacy) {
        privacy.href = privacyAvailable()
            ? releaseConfig.privacyUrl
            : '#';

        privacy.classList.toggle(
            'hidden',
            !privacyAvailable()
        );
    }

    if (!active) {
        show('auth');
        message('Publicación no activada o URL de acceso incorrecta.', true);
        return;
    }

    if (!window.supabase) {
        show('auth');
        message('No se ha podido cargar Supabase. Comprueba tu conexión.', true);
        return;
    }

    const hash = new URLSearchParams(location.hash.slice(1));
    const query = new URLSearchParams(location.search);
    const type = hash.get('type') || query.get('type');

    if (
        hash.has('error') ||
        hash.has('error_code') ||
        query.has('error') ||
        query.has('error_code')
    ) {
        clearCallback();
        show('auth');
        message('El enlace no es válido o ha caducado. Solicita otro correo.', true);
        return;
    }

    if (
        ['recovery', 'signup'].includes(type) ||
        hash.has('access_token') ||
        hash.has('refresh_token')
    ) {
        const access_token = hash.get('access_token');
        const refresh_token = hash.get('refresh_token');

        clearCallback();
        show('auth');

        await action(async () => {
            if (
                !['recovery', 'signup'].includes(type) ||
                !access_token ||
                !refresh_token
            ) {
                throw Error('Enlace incompleto o vencido. Solicita otro correo.');
            }

            if (type === 'recovery' && !resetAllowed()) {
                throw Error('Recuperación todavía no habilitada.');
            }

            if (type === 'signup' && !signupAllowed()) {
                throw Error('Registro todavía no habilitado.');
            }

            const client = ensureDb();

            requireOk(
                await client.auth.setSession({
                    access_token,
                    refresh_token
                })
            );

            const u = requireOk(
                await client.auth.getUser()
            ).user;

            if (!u?.email) {
                await client.auth.signOut({ scope: 'local' });
                throw Error('El enlace no corresponde a una cuenta válida.');
            }

            if (type === 'recovery') {
                recoveryReady = true;

                $('recoveryPassword').value = '';
                $('recoveryConfirm').value = '';

                show('recovery');

                $('logout').classList.add('hidden');
                $('recoveryEmail').textContent = u.email;
            } else {
                requireOk(
                    await client.auth.signOut({
                        scope: 'local'
                    })
                );

                show('auth');
                message('Correo confirmado. Ya puedes iniciar sesión.');
            }
        });

        return;
    }

    await action(refresh);
}

$('recoveryForm').onsubmit = e => {
    e.preventDefault();

    action(async () => {
        if (!recoveryReady || !resetAllowed()) {
            throw Error('Solicita primero un enlace de recuperación válido.');
        }

        const u = requireOk(
            await ensureDb().auth.getUser()
        ).user;

        releaseAuthGuard(u?.email, 'recovery');

        const password = $('recoveryPassword').value;

        if (
            password.length < 8 ||
            password !== $('recoveryConfirm').value
        ) {
            throw Error(
                'Introduce y confirma una contraseña de al menos 8 caracteres.'
            );
        }

        requireOk(
            await db.auth.updateUser({ password })
        );

        recoveryReady = false;

        requireOk(
            await db.auth.signOut({
                scope: 'local'
            })
        );

        $('recoveryPassword').value = '';
        $('recoveryConfirm').value = '';

        show('auth');

        message(
            'Contraseña actualizada. Inicia sesión con la nueva contraseña.'
        );
    });
};

$('cancelRecovery').onclick = () => action(async () => {
    recoveryReady = false;

    requireOk(
        await ensureDb().auth.signOut({
            scope: 'local'
        })
    );

    $('recoveryPassword').value = '';
    $('recoveryConfirm').value = '';

    show('auth');
});

init();
