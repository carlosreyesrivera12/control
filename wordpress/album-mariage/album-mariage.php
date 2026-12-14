<?php
/*
Plugin Name: Album Mariage
Description: Album de mariage privé : accueil avec diaporama, galerie, notre histoire, nos amis et contact. Accès des invités par identifiant et mot de passe choisis par l'administrateur.
Version: 1.1.1
Author: BeUnifyT
Text Domain: album-mariage
Requires at least: 6.0
Requires PHP: 7.4
*/
if (!defined('ABSPATH')) exit;
define('AM_VER', '1.1.1');
define('AM_DIR', plugin_dir_path(__FILE__));
define('AM_URL', plugin_dir_url(__FILE__));

/* ── activación: crea la página privada «Album de mariage» (no toca nada más del sitio) ── */
register_activation_hook(__FILE__, function () {
    $id = (int) get_option('am_page');
    if (!$id || !get_post($id)) {
        $id = wp_insert_post(['post_title' => 'Album de mariage', 'post_name' => 'album-mariage', 'post_status' => 'publish', 'post_type' => 'page', 'post_content' => '<!-- Album Mariage : cette page est affichée par l\'extension. -->']);
        update_option('am_page', $id);
    }
});

require_once __DIR__ . '/photos.php';
function am_page_id() { return (int) get_option('am_page'); }
function am_token() {
    $l = get_option('am_login');
    return $l ? hash_hmac('sha256', $l['user'] . '|' . $l['hash'], wp_salt('auth')) : '';
}
function am_ok() {
    if (current_user_can('edit_pages')) return true;
    $t = am_token();
    return $t && isset($_COOKIE['am_auth']) && hash_equals($t, (string) $_COOKIE['am_auth']);
}

/* ── la página del álbum se muestra con su propia plantilla (sin el tema), antes que extensiones de «en construcción» ── */
function am_is_album_request() {
    $pid = am_page_id();
    if (!$pid || is_admin() || wp_doing_ajax() || (defined('REST_REQUEST') && REST_REQUEST)) return false;
    if (isset($_GET['page_id']) && (int) $_GET['page_id'] === $pid) return true;
    $want = trailingslashit((string) wp_parse_url(get_permalink($pid), PHP_URL_PATH));
    $got = trailingslashit((string) wp_parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH));
    if ($want !== '/' && $got === $want) return true;
    if (get_option('am_home') && $got === trailingslashit((string) wp_parse_url(home_url('/'), PHP_URL_PATH)) && !array_diff(array_keys($_GET), ['am_err'])) { $GLOBALS['am_at_home'] = true; return true; }
    return false;
}
function am_url() { return get_option('am_home') ? home_url('/') : get_permalink(am_page_id()); }
add_action('init', function () { if (am_is_album_request()) am_serve(); }, 1);
add_action('template_redirect', function () {
    $pid = am_page_id();
    if (is_attachment()) {
        $p = get_post();
        if ($p && in_array((int) $p->ID, array_map('intval', wp_list_pluck(am_photos(), 'att')), true) && !am_ok()) { wp_safe_redirect(get_permalink($pid)); exit; }
    }
    if (!$pid || !is_page($pid)) return;
    am_serve();
}, 0);
function am_serve() {
    $pid = am_page_id();
    if (!empty($_POST['am_login'])) {
        $l = get_option('am_login');
        $ok = $l && isset($_POST['am_nonce']) && wp_verify_nonce($_POST['am_nonce'], 'am_login')
            && hash_equals(strtolower($l['user']), strtolower(trim(wp_unslash($_POST['am_user'] ?? ''))))
            && wp_check_password(wp_unslash($_POST['am_pass'] ?? ''), $l['hash']);
        if ($ok) {
            setcookie('am_auth', am_token(), ['expires' => time() + 60 * DAY_IN_SECONDS, 'path' => COOKIEPATH ?: '/', 'secure' => is_ssl(), 'httponly' => true, 'samesite' => 'Lax']);
            wp_safe_redirect(!empty($GLOBALS['am_at_home']) ? home_url('/') : get_permalink($pid)); exit;
        }
        sleep(1);
        wp_safe_redirect(add_query_arg('am_err', 1, !empty($GLOBALS['am_at_home']) ? home_url('/') : get_permalink($pid))); exit;
    }
    nocache_headers();
    include AM_DIR . 'template.php';
    exit;
}
add_filter('wp_robots', function ($r) { if (is_page(am_page_id())) { $r['noindex'] = true; $r['nofollow'] = true; } return $r; });

/* ── datos para la web ── */
function am_photos() { $p = get_option('am_photos', []); return is_array($p) ? $p : []; }
function am_front_data() {
    $ph = [];
    foreach (am_photos() as $p) {
        $full = wp_get_attachment_image_url($p['att'], 'full');
        if (!$full) continue;
        $ph[] = ['id' => $p['id'], 'full' => $full, 'th' => wp_get_attachment_image_url($p['att'], 'medium_large') ?: $full, 'cap' => $p['cap'] ?? '', 'wcat' => $p['wcat'] ?? ''];
    }
    return ['photos' => $ph, 'cfg' => get_option('am_cfg', ['t' => 'Mariage', 's' => '', 'd' => '', 'web' => new stdClass()]), 'rest' => esc_url_raw(rest_url('am/v1/')), 'nonce' => wp_create_nonce('wp_rest'), 'admin' => current_user_can('manage_options'), 'g' => am_g_front()];
}

/* ── REST: textos/decoración (admin), fotos (admin), mensajes (invitados con acceso) ── */
add_action('rest_api_init', function () {
    $admin = function () { return current_user_can('manage_options'); };
    register_rest_route('am/v1', '/cfg', ['methods' => 'POST', 'permission_callback' => $admin, 'callback' => function ($r) {
        $c = $r->get_param('cfg');
        if (!is_array($c)) return new WP_Error('bad', 'cfg', ['status' => 400]);
        if (strlen(wp_json_encode($c)) > 500000) return new WP_Error('big', 'cfg', ['status' => 413]);
        $cur = get_option('am_cfg', []);
        update_option('am_cfg', ['t' => sanitize_text_field($c['t'] ?? ($cur['t'] ?? '')), 's' => sanitize_text_field($c['s'] ?? ''), 'd' => sanitize_text_field($c['d'] ?? ''), 'web' => am_clean($c['web'] ?? [])], false);
        return ['ok' => true];
    }]);
    register_rest_route('am/v1', '/photo', ['methods' => 'POST', 'permission_callback' => $admin, 'callback' => function ($r) {
        $id = (string) $r->get_param('id'); $ph = am_photos();
        foreach ($ph as &$p) if ((string) $p['id'] === $id) { $p['cap'] = sanitize_text_field((string) $r->get_param('cap')); $p['wcat'] = sanitize_key((string) $r->get_param('wcat')); }
        update_option('am_photos', $ph, false);
        return ['ok' => true];
    }]);
    register_rest_route('am/v1', '/addphoto', ['methods' => 'POST', 'permission_callback' => $admin, 'callback' => function ($r) {
        $id = preg_replace('/[^A-Za-z0-9_\-]/', '', (string) $r->get_param('id'));
        $ph = am_photos();
        foreach ($ph as $p) if ((string) $p['id'] === $id) return ['ok' => true, 'skip' => true];
        $d = (string) $r->get_param('data');
        if (!preg_match('#^data:image/(jpeg|png|webp);base64,#', $d, $m)) return new WP_Error('bad', 'image', ['status' => 400]);
        $bin = base64_decode(substr($d, strpos($d, ',') + 1));
        if (!$bin) return new WP_Error('bad', 'image', ['status' => 400]);
        require_once ABSPATH . 'wp-admin/includes/file.php'; require_once ABSPATH . 'wp-admin/includes/media.php'; require_once ABSPATH . 'wp-admin/includes/image.php';
        $tmp = wp_tempnam($id . '.jpg'); file_put_contents($tmp, $bin);
        $cap = sanitize_text_field((string) $r->get_param('cap'));
        $att = media_handle_sideload(['name' => 'mariage-' . $id . '.' . ($m[1] === 'jpeg' ? 'jpg' : $m[1]), 'tmp_name' => $tmp], am_page_id(), $cap);
        if (is_wp_error($att)) { @unlink($tmp); return $att; }
        $ph = am_photos();
        $ph[] = ['id' => $id, 'att' => $att, 'cap' => $cap, 'wcat' => sanitize_key((string) $r->get_param('wcat'))];
        update_option('am_photos', $ph, false);
        return ['ok' => true, 'att' => $att];
    }]);
    register_rest_route('am/v1', '/msg', ['methods' => 'POST', 'permission_callback' => 'am_ok', 'callback' => function ($r) {
        $m = get_option('am_msgs', []);
        if (!is_array($m)) $m = [];
        $m[] = ['n' => sanitize_text_field((string) $r->get_param('n')), 'e' => sanitize_email((string) $r->get_param('e')), 'm' => sanitize_textarea_field((string) $r->get_param('m')), 'ts' => time() * 1000];
        update_option('am_msgs', array_slice($m, -500), false);
        $to = get_option('am_notify');
        if ($to) wp_mail(array_map('trim', explode(',', $to)), 'Nouveau message sur l\'album de mariage', end($m)['n'] . " :\n\n" . end($m)['m']);
        return ['ok' => true];
    }]);
    register_rest_route('am/v1', '/msgs', ['methods' => 'GET', 'permission_callback' => $admin, 'callback' => function () { $m = get_option('am_msgs', []); return is_array($m) ? $m : []; }]);
});
function am_clean($v) {
    if (is_array($v)) { $o = []; foreach ($v as $k => $x) $o[is_int($k) ? $k : preg_replace('/[^A-Za-z0-9_:\-]/', '', (string) $k)] = am_clean($x); return $o; }
    if (is_bool($v) || is_int($v) || is_float($v)) return $v;
    return sanitize_textarea_field((string) $v);
}

/* ── panel de administración ── */
add_action('admin_menu', function () {
    add_menu_page('Album Mariage', 'Album Mariage', 'manage_options', 'album-mariage', 'am_admin', 'dashicons-heart', 3);
});
add_action('in_admin_header', function () {
    if (($_GET['page'] ?? '') === 'album-mariage') { remove_all_actions('admin_notices'); remove_all_actions('all_admin_notices'); remove_all_actions('network_admin_notices'); }
}, 1000);
add_action('admin_enqueue_scripts', function ($h) {
    if ($h !== 'toplevel_page_album-mariage') return;
    wp_enqueue_media();
    wp_enqueue_script('jquery-ui-sortable');
});

function am_import_zip($file, $replace) {
    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/media.php';
    require_once ABSPATH . 'wp-admin/includes/image.php';
    WP_Filesystem();
    $dir = trailingslashit(get_temp_dir()) . 'am-import-' . wp_generate_password(8, false);
    $res = unzip_file($file, $dir);
    if (is_wp_error($res)) return $res->get_error_message();
    $cfgf = $dir . '/config.json';
    if (!file_exists($cfgf)) return 'Fichier config.json introuvable dans le ZIP.';
    $c = json_decode(file_get_contents($cfgf), true);
    if (!$c || empty($c['photos'])) return 'Le fichier ne contient pas de photos.';
    $old = $replace ? [] : am_photos();
    $known = []; foreach ($old as $p) $known[(string) $p['id']] = true;
    $pid = am_page_id(); $n = 0;
    foreach ($c['photos'] as $p) {
        $id = preg_replace('/[^A-Za-z0-9_\-]/', '', (string) $p['id']);
        if (isset($known[$id])) continue;
        $src = $dir . '/' . ltrim(str_replace('..', '', (string) $p['file']), '/');
        if (!file_exists($src)) continue;
        $tmp = wp_tempnam($id . '.jpg'); copy($src, $tmp);
        $att = media_handle_sideload(['name' => 'mariage-' . $id . '.jpg', 'tmp_name' => $tmp], $pid, sanitize_text_field($p['cap'] ?? ''));
        if (is_wp_error($att)) { @unlink($tmp); continue; }
        $old[] = ['id' => $id, 'att' => $att, 'cap' => sanitize_text_field($p['cap'] ?? ''), 'wcat' => sanitize_key($p['wcat'] ?? '')];
        $n++;
    }
    update_option('am_photos', $old, false);
    if ($replace || !get_option('am_cfg')) {
        $cv = $c['cover'] ?? [];
        update_option('am_cfg', ['t' => sanitize_text_field($cv['t'] ?? 'Mariage'), 's' => sanitize_text_field($cv['s'] ?? ''), 'd' => sanitize_text_field($cv['d'] ?? ''), 'web' => am_clean($c['web'] ?? [])], false);
    }
    global $wp_filesystem; if ($wp_filesystem) $wp_filesystem->delete($dir, true);
    return $n . ' photo(s) importée(s).';
}

function am_admin() {
    if (!current_user_can('manage_options')) return;
    $msg = '';
    if (!empty($_POST['am_act']) && check_admin_referer('am_admin')) {
        $act = sanitize_key($_POST['am_act']);
        if ($act === 'login') {
            $u = sanitize_user(wp_unslash($_POST['am_user'] ?? ''), true); $pw = (string) wp_unslash($_POST['am_pass'] ?? '');
            $cur = get_option('am_login');
            if ($u === '') $msg = 'Indiquez un identifiant.';
            elseif ($pw === '' && !$cur) $msg = 'Indiquez un mot de passe.';
            else { update_option('am_login', ['user' => $u, 'hash' => $pw !== '' ? wp_hash_password($pw) : $cur['hash']], false); $msg = 'Accès des invités enregistré. Les invités déjà entrés devront saisir le nouveau mot de passe s\'il a changé.'; }
            update_option('am_notify', implode(', ', array_filter(array_map('sanitize_email', preg_split('/[\s,;]+/', (string) wp_unslash($_POST['am_notify'] ?? ''))), 'is_email')), false);
        } elseif ($act === 'import' && !empty($_FILES['am_zip']['tmp_name'])) {
            $msg = am_import_zip($_FILES['am_zip']['tmp_name'], !empty($_POST['am_replace']));
        } elseif ($act === 'order') {
            $in = json_decode(wp_unslash($_POST['am_order'] ?? '[]'), true);
            $by = []; foreach (am_photos() as $p) $by[(string) $p['id']] = $p;
            $out = [];
            if (is_array($in)) foreach ($in as $r) {
                $id = (string) ($r['id'] ?? '');
                if (isset($by[$id])) $p = $by[$id];
                elseif (!empty($r['att']) && get_post((int) $r['att'])) $p = ['id' => 'wp' . (int) $r['att'], 'att' => (int) $r['att']];
                else continue;
                $p['cap'] = sanitize_text_field($r['cap'] ?? ''); $p['wcat'] = sanitize_key($r['wcat'] ?? '');
                $out[] = $p;
            }
            update_option('am_photos', $out, false); $msg = 'Ordre et légendes enregistrés (' . count($out) . ' photos).';
        } elseif ($act === 'page') { $np = (int) ($_POST['am_page'] ?? 0); if ($np && get_post($np)) { update_option('am_page', $np); update_option('am_home', 0, false); $msg = 'L\'album s\'affiche maintenant sur ' . get_permalink($np) . ' (le contenu d\'origine de cette page n\'est pas supprimé).'; }
        } elseif ($act === 'home') { update_option('am_home', !empty($_POST['am_home']) ? 1 : 0, false); $msg = get_option('am_home') ? 'L\'album s\'affiche maintenant à l\'adresse principale du site.' : 'L\'album n\'est plus sur l\'adresse principale.';
        } elseif ($act === 'gmod') { update_option('am_gmod', !empty($_POST['am_gmod']) ? 1 : 0, false); $msg = get_option('am_gmod') ? 'Les photos des invités attendront votre validation.' : 'Les photos des invités sont publiées tout de suite.';
        } elseif ($act === 'delmsgs') { update_option('am_msgs', [], false); $msg = 'Messages supprimés.'; }
    }
    $login = get_option('am_login'); $url = am_url(); $ph = am_photos(); $msgs = get_option('am_msgs', []);
    $cats = ['' => 'Automatique', 'cer' => 'La cérémonie', 'fete' => 'La fête', 'fam' => 'La famille et les amis', 'det' => 'Les détails'];
    ?>
    <div class="wrap am"><h1>💍 Album Mariage</h1>
    <?php if ($msg): ?><div class="notice notice-success"><p><?php echo esc_html($msg); ?></p></div><?php endif; ?>
    <style>.am .card{max-width:980px;padding:18px 24px;margin:18px 0}.am h2{margin-top:0}.am .big{font-size:16px}.am input.regular-text{font-size:16px;height:40px}
    #amList{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;margin:12px 0}#amList li{list-style:none;background:#fff;border:1px solid #ddd;border-radius:10px;padding:8px;cursor:move;margin:0}
    #amList img{width:100%;height:130px;object-fit:contain;background:#f3f0ea;border-radius:6px;display:block}#amList input,#amList select{width:100%;margin-top:6px}#amList .x{float:right;color:#b42318;cursor:pointer;border:0;background:none;font-size:16px}
    .am .url{font-size:16px;padding:8px 12px;background:#f6f7f7;border:1px solid #ddd;border-radius:6px;display:inline-block}</style>

    <div class="card"><h2>1. Accès des invités (identifiant et mot de passe)</h2>
      <p class="big">Adresse de l'album à partager : <span class="url"><?php echo esc_html($url); ?></span> <a class="button" href="<?php echo esc_url($url); ?>" target="_blank">Ouvrir l'album</a></p>
      <form method="post" style="margin:0 0 12px"><?php wp_nonce_field('am_admin'); ?><input type="hidden" name="am_act" value="page"><label class="big">Page qui affiche l'album : <?php wp_dropdown_pages(['name' => 'am_page', 'selected' => am_page_id(), 'post_status' => ['publish', 'private', 'draft']]); ?></label> <button class="button">Utiliser cette page</button></form>
      <form method="post" style="margin:0 0 12px"><?php wp_nonce_field('am_admin'); ?><input type="hidden" name="am_act" value="home"><label class="big"><input type="checkbox" name="am_home" value="1" <?php checked(get_option('am_home')); ?> onchange="this.form.submit()"> Afficher l'album directement sur <b><?php echo esc_html(home_url('/')); ?></b> (adresse courte)</label></form>
      <form method="post"><?php wp_nonce_field('am_admin'); ?><input type="hidden" name="am_act" value="login">
      <table class="form-table"><tr><th>Identifiant des invités</th><td><input class="regular-text" name="am_user" value="<?php echo esc_attr($login['user'] ?? ''); ?>" required></td></tr>
      <tr><th>Mot de passe des invités</th><td><input class="regular-text" name="am_pass" type="text" autocomplete="new-password" placeholder="<?php echo $login ? 'Laisser vide pour garder l\'actuel' : 'Choisissez un mot de passe'; ?>"><p class="description">Le même identifiant et mot de passe pour toute la famille. Vous pouvez le changer quand vous voulez.</p></td></tr>
      <tr><th>Recevoir les messages par e-mail</th><td><input class="regular-text" name="am_notify" type="text" value="<?php echo esc_attr(get_option('am_notify', '')); ?>" placeholder="adresse1@gmail.com, adresse2@gmail.com"><p class="description">Une ou plusieurs adresses, séparées par une virgule.</p></td></tr></table>
      <?php submit_button('Enregistrer l\'accès'); ?></form></div>

    <?php $gg = am_g_get(); $gp = count(array_filter($gg['photos'], fn($x) => empty($x['ok']) && empty($x['del']))); $gt = count(array_filter($gg['photos'], fn($x) => empty($x['del']))); ?>
    <div class="card"><h2>Photos des invités (onglet « Photos »)</h2>
      <p class="big"><?php echo (int) $gt; ?> photo(s) envoyée(s) par la famille, dont <b><?php echo (int) $gp; ?> à valider</b>, dans <?php echo count($gg['albums']); ?> album(s).</p>
      <form method="post" style="margin:0 0 12px"><?php wp_nonce_field('am_admin'); ?><input type="hidden" name="am_act" value="gmod"><label class="big"><input type="checkbox" name="am_gmod" value="1" <?php checked(am_g_mod()); ?> onchange="this.form.submit()"> Vérifier les photos des invités avant de les montrer à tout le monde</label></form>
      <a class="button button-primary button-hero" href="<?php echo esc_url($url . '#photos'); ?>" target="_blank">Ouvrir l'onglet Photos (valider, albums, corbeille)</a></div>

    <div class="card"><h2>2. Photos : ordre, légendes et chapitres</h2>
      <p class="big">Faites glisser les photos pour changer l'ordre. Le texte sous chaque photo est la légende.</p>
      <form method="post" id="amOrderF"><?php wp_nonce_field('am_admin'); ?><input type="hidden" name="am_act" value="order"><input type="hidden" name="am_order" id="amOrder">
      <p><button type="button" class="button" id="amAdd">+ Ajouter des photos de la médiathèque</button></p>
      <ul id="amList"><?php foreach ($ph as $p): $t = wp_get_attachment_image_url($p['att'], 'medium'); ?>
        <li data-id="<?php echo esc_attr($p['id']); ?>" data-att="<?php echo (int) $p['att']; ?>"><button type="button" class="x" title="Retirer de l'album">✕</button><img src="<?php echo esc_url($t); ?>" alt="">
        <input class="cap" value="<?php echo esc_attr($p['cap'] ?? ''); ?>" placeholder="Légende"><select class="cat"><?php foreach ($cats as $k => $v) echo '<option value="' . esc_attr($k) . '"' . selected($p['wcat'] ?? '', $k, false) . '>' . esc_html($v) . '</option>'; ?></select></li>
      <?php endforeach; ?></ul>
      <?php submit_button('Enregistrer l\'ordre et les légendes'); ?></form></div>

    <div class="card"><h2>3. Textes, cadres, stickers et pages</h2>
      <p class="big">Ouvrez l'album (vous êtes connecté comme administrateur) et touchez <b>« Modifier les textes »</b> en bas à droite : vous pourrez écrire, ajouter ou retirer des textes, choisir le cadre des photos, la vitesse et l'effet du diaporama, et placer des stickers.</p>
      <a class="button button-primary button-hero" href="<?php echo esc_url($url); ?>" target="_blank">Ouvrir l'album pour le modifier</a></div>

    <div class="card"><h2>4. Importer depuis BeUnifyT</h2>
      <form method="post" enctype="multipart/form-data"><?php wp_nonce_field('am_admin'); ?><input type="hidden" name="am_act" value="import">
      <p><input type="file" name="am_zip" accept=".zip" required> <label><input type="checkbox" name="am_replace" value="1"> Remplacer les photos et textes actuels</label></p>
      <?php submit_button('Importer le fichier', 'secondary'); ?></form></div>

    <div class="card"><h2>5. Messages reçus (<?php echo is_array($msgs) ? count($msgs) : 0; ?>)</h2>
      <?php if (is_array($msgs) && $msgs): foreach (array_reverse($msgs) as $m): ?><p class="big"><b><?php echo esc_html($m['n']); ?></b> <?php echo esc_html($m['e']); ?> · <?php echo esc_html(wp_date('d/m/Y H:i', (int) ($m['ts'] / 1000))); ?><br><?php echo nl2br(esc_html($m['m'])); ?></p><?php endforeach; ?>
      <form method="post"><?php wp_nonce_field('am_admin'); ?><input type="hidden" name="am_act" value="delmsgs"><?php submit_button('Supprimer tous les messages', 'delete small'); ?></form>
      <?php else: ?><p class="big">Aucun message pour le moment.</p><?php endif; ?></div>
    </div>
    <script>jQuery(function($){const L=$('#amList');L.sortable();L.on('click','.x',function(){$(this).closest('li').remove()});
      const cats=<?php echo wp_json_encode($cats); ?>;
      $('#amAdd').on('click',function(){const f=wp.media({title:'Ajouter des photos',multiple:true,library:{type:'image'}});f.on('select',function(){f.state().get('selection').each(function(a){a=a.toJSON();const t=(a.sizes&&a.sizes.medium?a.sizes.medium.url:a.url);
        const li=$('<li>').attr('data-id','wp'+a.id).attr('data-att',a.id).append('<button type="button" class="x" title="Retirer">✕</button>').append($('<img>').attr('src',t)).append($('<input class="cap" placeholder="Légende">').val(a.caption||'')).append($('<select class="cat">').append(Object.keys(cats).map(k=>$('<option>').val(k).text(cats[k]))));L.append(li)})});f.open()});
      $('#amOrderF').on('submit',function(){$('#amOrder').val(JSON.stringify(L.children('li').map(function(){return{id:$(this).data('id')+'',att:$(this).data('att'),cap:$(this).find('.cap').val(),wcat:$(this).find('.cat').val()}}).get()))})});</script>
    <?php
}
