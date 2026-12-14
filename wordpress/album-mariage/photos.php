<?php
/* Album Mariage — pestaña «Photos» (fotos de los invitados, álbumes, moderación) y «Notre famille» (árbol). */
if (!defined('ABSPATH')) exit;

function am_g_get() { $g = get_option('am_g', []); if (!is_array($g)) $g = []; return $g + ['albums' => [], 'photos' => []]; }
function am_g_put($g) { update_option('am_g', $g, false); }
function am_g_id() { return substr(str_replace(['+', '/', '='], '', base64_encode(random_bytes(9))), 0, 10); }
function am_g_mod() { return (int) get_option('am_gmod', 0) === 1; }

/* datos para la página: el invitado solo ve las fotos aprobadas, visibles y fuera de la papelera */
function am_g_front() {
    $g = am_g_get(); $adm = current_user_can('manage_options'); $out = [];
    foreach ($g['photos'] as $p) {
        if (!$adm && (empty($p['ok']) || !empty($p['hid']) || !empty($p['del']))) continue;
        $full = wp_get_attachment_image_url($p['att'], 'full'); if (!$full) continue;
        $out[] = array_merge($p, ['full' => $full, 'th' => wp_get_attachment_image_url($p['att'], 'medium_large') ?: $full]);
    }
    $fam = get_option('am_fam', null);
    return ['albums' => array_values($g['albums']), 'photos' => $out, 'mod' => am_g_mod(), 'fam' => is_array($fam) ? $fam : null];
}

function am_g_clean_txt($v, $max = 300) { return mb_substr(sanitize_text_field((string) $v), 0, $max); }

add_action('rest_api_init', function () {
    $admin = function () { return current_user_can('manage_options'); };
    $guest = function () { return am_ok(); };

    register_rest_route('am/v1', '/g', ['methods' => 'GET', 'permission_callback' => $guest, 'callback' => function () { return am_g_front(); }]);

    /* subida de una foto (ya reducida en el navegador) */
    register_rest_route('am/v1', '/g/up', ['methods' => 'POST', 'permission_callback' => $guest, 'callback' => function ($r) {
        $d = (string) $r->get_param('data');
        if (!preg_match('#^data:image/(jpeg|png|webp);base64,#', $d, $m)) return new WP_Error('bad', 'image', ['status' => 400]);
        $bin = base64_decode(substr($d, strpos($d, ',') + 1));
        if (!$bin || strlen($bin) > 12 * 1024 * 1024) return new WP_Error('bad', 'image', ['status' => 400]);
        $g = am_g_get();
        $al = preg_replace('/[^A-Za-z0-9]/', '', (string) $r->get_param('al'));
        $new = am_g_clean_txt($r->get_param('alnew'), 60);
        if ($new !== '') {
            foreach ($g['albums'] as $a) if (mb_strtolower($a['n']) === mb_strtolower($new)) { $al = $a['id']; break; }
            if (!$al || !array_filter($g['albums'], fn($a) => $a['id'] === $al)) { $al = am_g_id(); $g['albums'][] = ['id' => $al, 'n' => $new, 'cover' => '', 'o' => count($g['albums'])]; }
        }
        require_once ABSPATH . 'wp-admin/includes/file.php'; require_once ABSPATH . 'wp-admin/includes/media.php'; require_once ABSPATH . 'wp-admin/includes/image.php';
        $id = am_g_id(); $tmp = wp_tempnam($id . '.jpg'); file_put_contents($tmp, $bin);
        $cap = am_g_clean_txt($r->get_param('cap'));
        $att = media_handle_sideload(['name' => 'mariage-invite-' . $id . '.' . ($m[1] === 'jpeg' ? 'jpg' : $m[1]), 'tmp_name' => $tmp], am_page_id(), $cap);
        if (is_wp_error($att)) { @unlink($tmp); return $att; }
        $adm = current_user_can('manage_options'); $t = (int) $r->get_param('t');
        $p = ['id' => $id, 'att' => $att, 'al' => $al, 'cap' => $cap, 'by' => am_g_clean_txt($r->get_param('by'), 60), 'pp' => am_g_clean_txt($r->get_param('pp')), 'lieu' => am_g_clean_txt($r->get_param('lieu'), 120),
              't' => $t > 0 ? $t : time() * 1000, 'up' => time() * 1000, 'ok' => ($adm || !am_g_mod()) ? 1 : 0, 'hid' => 0, 'pin' => 0, 'del' => 0, 'fav' => 0, 'rot' => 0, 'notes' => []];
        $g = array_merge(am_g_get(), ['albums' => $g['albums']]); $g['photos'][] = $p; am_g_put($g);
        $to = get_option('am_notify');
        if ($to && !$adm && !get_transient('am_g_mail')) { set_transient('am_g_mail', 1, 10 * MINUTE_IN_SECONDS); wp_mail(array_map('trim', explode(',', $to)), 'Nouvelles photos sur l\'album de mariage', ($p['by'] ?: 'Un invité') . " vient d'envoyer des photos." . ($p['ok'] ? '' : "\nElles attendent votre validation : " . admin_url('admin.php?page=album-mariage'))); }
        $full = wp_get_attachment_image_url($att, 'full');
        return array_merge($p, ['full' => $full, 'th' => wp_get_attachment_image_url($att, 'medium_large') ?: $full, 'albums' => $g['albums']]);
    }]);

    /* corazón y petit mot (todos los invitados) */
    register_rest_route('am/v1', '/g/fav', ['methods' => 'POST', 'permission_callback' => $guest, 'callback' => function ($r) {
        $id = (string) $r->get_param('id'); $d = (int) $r->get_param('d') > 0 ? 1 : -1; $g = am_g_get(); $n = 0;
        foreach ($g['photos'] as &$p) if ($p['id'] === $id) { $p['fav'] = max(0, (int) $p['fav'] + $d); $n = $p['fav']; }
        am_g_put($g); return ['fav' => $n];
    }]);
    register_rest_route('am/v1', '/g/note', ['methods' => 'POST', 'permission_callback' => $guest, 'callback' => function ($r) {
        $id = (string) $r->get_param('id'); $m = mb_substr(sanitize_textarea_field((string) $r->get_param('m')), 0, 500); if ($m === '') return new WP_Error('bad', 'vide', ['status' => 400]);
        $g = am_g_get(); $notes = [];
        foreach ($g['photos'] as &$p) if ($p['id'] === $id) { $p['notes'][] = ['n' => am_g_clean_txt($r->get_param('n'), 60), 'm' => $m, 'ts' => time() * 1000]; $p['notes'] = array_slice($p['notes'], -100); $notes = $p['notes']; }
        am_g_put($g); return ['notes' => $notes];
    }]);

    /* álbumes: crear (todos); renombrar, portada, orden, borrar (Alain) */
    register_rest_route('am/v1', '/g/album', ['methods' => 'POST', 'permission_callback' => $guest, 'callback' => function ($r) {
        $act = sanitize_key((string) $r->get_param('act')); $id = preg_replace('/[^A-Za-z0-9]/', '', (string) $r->get_param('id'));
        $adm = current_user_can('manage_options'); if ($act !== 'create' && !$adm) return new WP_Error('forbidden', 'admin', ['status' => 403]);
        $g = am_g_get(); $n = am_g_clean_txt($r->get_param('n'), 60);
        if ($act === 'create') { if ($n === '') return new WP_Error('bad', 'nom', ['status' => 400]); $id = am_g_id(); $g['albums'][] = ['id' => $id, 'n' => $n, 'cover' => '', 'o' => count($g['albums'])]; }
        foreach ($g['albums'] as &$a) if ($a['id'] === $id) {
            if ($act === 'rename' && $n !== '') $a['n'] = $n;
            if ($act === 'cover') $a['cover'] = preg_replace('/[^A-Za-z0-9]/', '', (string) $r->get_param('cover'));
        }
        unset($a);
        if ($act === 'order') { $ord = (array) $r->get_param('ids'); foreach ($g['albums'] as &$a) { $k = array_search($a['id'], $ord, true); $a['o'] = $k === false ? 999 : $k; } unset($a); usort($g['albums'], fn($x, $y) => $x['o'] <=> $y['o']); }
        if ($act === 'delete') { $g['albums'] = array_values(array_filter($g['albums'], fn($a) => $a['id'] !== $id)); foreach ($g['photos'] as &$p) if ($p['al'] === $id) $p['al'] = ''; unset($p); }
        am_g_put($g); return ['albums' => $g['albums'], 'id' => $id];
    }]);

    /* acciones de Alain sobre fotos */
    register_rest_route('am/v1', '/g/photo', ['methods' => 'POST', 'permission_callback' => $admin, 'callback' => function ($r) {
        $ids = array_map('strval', (array) $r->get_param('ids')); $act = sanitize_key((string) $r->get_param('act')); $g = am_g_get(); $purge = [];
        foreach ($g['photos'] as $k => &$p) {
            if (!in_array($p['id'], $ids, true)) continue;
            switch ($act) {
                case 'approve': $p['ok'] = 1; break;
                case 'trash': $p['del'] = time() * 1000; break;
                case 'restore': $p['del'] = 0; break;
                case 'hide': $p['hid'] = 1; break;
                case 'unhide': $p['hid'] = 0; break;
                case 'pin': $p['pin'] = 1; break;
                case 'unpin': $p['pin'] = 0; break;
                case 'rot': $p['rot'] = ((int) $p['rot'] + 90) % 360; break;
                case 'move': $p['al'] = preg_replace('/[^A-Za-z0-9]/', '', (string) $r->get_param('al')); break;
                case 'edit': foreach (['cap' => 300, 'pp' => 300, 'lieu' => 120] as $f => $mx) if ($r->get_param($f) !== null) $p[$f] = am_g_clean_txt($r->get_param($f), $mx);
                    if ((int) $r->get_param('t') > 0) $p['t'] = (int) $r->get_param('t'); break;
                case 'purge': $purge[] = $k; break;
            }
        }
        unset($p);
        foreach ($purge as $k) { wp_delete_attachment((int) $g['photos'][$k]['att'], true); unset($g['photos'][$k]); }
        $g['photos'] = array_values($g['photos']); am_g_put($g); return am_g_front();
    }]);

    /* descargar varias fotos o un álbum entero en un ZIP */
    register_rest_route('am/v1', '/g/zip', ['methods' => 'GET', 'permission_callback' => $guest, 'callback' => function ($r) {
        if (!class_exists('ZipArchive')) return new WP_Error('nozip', 'ZIP indisponible', ['status' => 500]);
        $ids = array_filter(explode(',', (string) $r->get_param('ids'))); $al = (string) $r->get_param('al'); $front = am_g_front(); $files = [];
        foreach ($front['photos'] as $p) if (($al !== '' && $p['al'] === $al && empty($p['del'])) || in_array($p['id'], $ids, true)) { $f = get_attached_file($p['att']); if ($f && file_exists($f)) $files[] = $f; }
        if (!$files) return new WP_Error('vide', 'Aucune photo', ['status' => 404]);
        $tmp = wp_tempnam('album.zip'); $z = new ZipArchive(); $z->open($tmp, ZipArchive::OVERWRITE); $i = 0;
        foreach ($files as $f) $z->addFile($f, sprintf('%03d-', ++$i) . basename($f));
        $z->close();
        nocache_headers(); header('Content-Type: application/zip'); header('Content-Disposition: attachment; filename="photos-mariage.zip"'); header('Content-Length: ' . filesize($tmp));
        readfile($tmp); @unlink($tmp); exit;
    }]);

    /* árbol familiar (solo Alain lo modifica) */
    register_rest_route('am/v1', '/fam', ['methods' => 'POST', 'permission_callback' => $admin, 'callback' => function ($r) {
        $in = (array) $r->get_param('people'); $out = [];
        foreach (array_slice($in, 0, 400) as $p) {
            if (!is_array($p)) continue;
            $out[] = ['id' => preg_replace('/[^A-Za-z0-9]/', '', (string) ($p['id'] ?? '')), 'pn' => am_g_clean_txt($p['pn'] ?? '', 80), 'nm' => am_g_clean_txt($p['nm'] ?? '', 80),
                'n' => am_g_clean_txt($p['n'] ?? '', 12), 'd' => am_g_clean_txt($p['d'] ?? '', 12), 'lieu' => am_g_clean_txt($p['lieu'] ?? '', 120),
                'note' => mb_substr(sanitize_textarea_field((string) ($p['note'] ?? '')), 0, 1500), 'ph' => esc_url_raw((string) ($p['ph'] ?? '')),
                'par' => array_values(array_map(fn($x) => preg_replace('/[^A-Za-z0-9]/', '', (string) $x), (array) ($p['par'] ?? []))), 'cj' => preg_replace('/[^A-Za-z0-9]/', '', (string) ($p['cj'] ?? ''))];
        }
        update_option('am_fam', $out, false); return ['ok' => true];
    }]);

    /* foto del árbol subida desde el dispositivo (Alain) */
    register_rest_route('am/v1', '/fam/photo', ['methods' => 'POST', 'permission_callback' => $admin, 'callback' => function ($r) {
        $d = (string) $r->get_param('data'); if (!preg_match('#^data:image/(jpeg|png|webp);base64,#', $d, $m)) return new WP_Error('bad', 'image', ['status' => 400]);
        require_once ABSPATH . 'wp-admin/includes/file.php'; require_once ABSPATH . 'wp-admin/includes/media.php'; require_once ABSPATH . 'wp-admin/includes/image.php';
        $tmp = wp_tempnam('famille.jpg'); file_put_contents($tmp, base64_decode(substr($d, strpos($d, ',') + 1)));
        $att = media_handle_sideload(['name' => 'famille-' . am_g_id() . '.jpg', 'tmp_name' => $tmp], am_page_id());
        if (is_wp_error($att)) { @unlink($tmp); return $att; }
        return ['url' => wp_get_attachment_image_url($att, 'medium_large') ?: wp_get_attachment_url($att)];
    }]);
});
