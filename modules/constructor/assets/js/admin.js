/**
 * Constructor admin JS
 * Vanilla JS + fetch. No jQuery.
 * Globals injected via wp_localize_script: window.acvConstructor
 */

( () => {
    'use strict';

    const { ajax_url, nonce, i18n } = window.acvConstructor ?? {};

    if ( ! ajax_url ) return;

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Send AJAX request to WordPress admin-ajax.php
     * @param {string} action
     * @param {Object} data
     * @returns {Promise<Object>}
     */
    async function ajax( action, data = {} ) {
        const body = new URLSearchParams( { action, nonce, ...data } );

        const res = await fetch( ajax_url, {
            method:  'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body,
        } );

        if ( ! res.ok ) throw new Error( `HTTP ${ res.status }` );

        return res.json();
    }

    function setLoading( btn, loading, originalText ) {
        btn.disabled = loading;
        btn.textContent = loading ? ( btn.dataset.loadingText ?? '…' ) : originalText;
    }

    // ── Bulk regenerate ───────────────────────────────────────────────────────

    const btnRegenerate = document.getElementById( 'acv-bulk-regenerate' );
    if ( btnRegenerate ) {
        btnRegenerate.addEventListener( 'click', async () => {
            const orig = btnRegenerate.textContent;
            setLoading( btnRegenerate, true, orig );
            btnRegenerate.dataset.loadingText = i18n?.regenerating ?? '…';

            try {
                const res = await ajax( 'arcanov_regenerate_css' );
                if ( res.success ) {
                    alert( res.data?.message ?? i18n?.success );
                    location.reload();
                } else {
                    alert( res.data?.message ?? i18n?.error );
                }
            } catch {
                alert( i18n?.error );
            } finally {
                setLoading( btnRegenerate, false, orig );
            }
        } );
    }

    // ── Cleanup orphaned ──────────────────────────────────────────────────────

    const btnCleanup = document.getElementById( 'acv-cleanup-orphaned' );
    if ( btnCleanup ) {
        btnCleanup.addEventListener( 'click', async () => {
            const orig = btnCleanup.textContent;
            setLoading( btnCleanup, true, orig );
            btnCleanup.dataset.loadingText = i18n?.cleaning ?? '…';

            try {
                const res = await ajax( 'arcanov_cleanup_orphaned_files' );
                if ( res.success ) {
                    alert( res.data?.message ?? i18n?.success );
                    location.reload();
                } else {
                    alert( res.data?.message ?? i18n?.error );
                }
            } catch {
                alert( i18n?.error );
            } finally {
                setLoading( btnCleanup, false, orig );
            }
        } );
    }

    // ── Regenerate single ─────────────────────────────────────────────────────

    document.querySelectorAll( '.acv-regenerate-single' ).forEach( btn => {
        btn.addEventListener( 'click', async () => {
            const postId = btn.dataset.postId;
            const orig   = btn.textContent;
            setLoading( btn, true, orig );
            btn.dataset.loadingText = i18n?.regenerating ?? '…';

            try {
                const res = await ajax( 'arcanov_regenerate_single', { post_id: postId } );
                if ( res.success ) {
                    alert( res.data?.message ?? i18n?.success );
                    location.reload();
                } else {
                    alert( res.data?.message ?? i18n?.error );
                }
            } catch {
                alert( i18n?.error );
            } finally {
                setLoading( btn, false, orig );
            }
        } );
    } );

    // ── Delete CSS file ───────────────────────────────────────────────────────

    document.querySelectorAll( '.acv-delete-css' ).forEach( btn => {
        btn.addEventListener( 'click', async () => {
            if ( ! confirm( i18n?.confirm_delete ?? 'Delete this CSS file?' ) ) return;

            const postId = btn.dataset.postId;
            const orig   = btn.textContent;
            setLoading( btn, true, orig );

            try {
                const res = await ajax( 'arcanov_delete_css_file', { post_id: postId } );
                if ( res.success ) {
                    alert( res.data?.message ?? i18n?.success );
                    location.reload();
                } else {
                    alert( res.data?.message ?? i18n?.error );
                }
            } catch {
                alert( i18n?.error );
            } finally {
                setLoading( btn, false, orig );
            }
        } );
    } );

} )();

// Import constructor admin styles
import '../scss/admin.scss';
