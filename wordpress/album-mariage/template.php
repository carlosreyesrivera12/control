<?php if(!defined('ABSPATH'))exit;
$am_ok=am_ok();$cfg=get_option('am_cfg',[]);$title=trim(($cfg['s']??'').' — '.($cfg['d']??''),' —');
?><!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title><?php echo esc_html($title?:'Album de mariage'); ?></title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700&family=Caveat:wght@700&display=swap">
<style>html,body{margin:0;background:#fff}</style>
<?php if($am_ok): ?><link rel="stylesheet" href="<?php echo esc_url(AM_URL.'assets/web.css?v='.AM_VER); ?>"><?php endif; ?>
</head><body>
<?php if(!$am_ok): $err=isset($_GET['am_err']); $ready=!!get_option('am_login'); ?>
<style>
body{font-family:'Open Sans',Arial,sans-serif;color:#444;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#fcfaf7}
.box{width:min(92vw,460px);background:#fff;border:1px solid #f0ece3;border-radius:20px;box-shadow:0 20px 50px rgba(0,0,0,.08);padding:40px 34px;text-align:center}
.k{font-size:18px;font-weight:700;letter-spacing:.38em;color:#9a6715}.n{font-family:Caveat,cursive;font-size:56px;line-height:1;color:#1a1a1a;margin:10px 0 4px}
.d{font-size:18px;letter-spacing:.3em;color:#666;font-weight:700}.l{display:block;text-align:left;font-weight:700;font-size:18px;margin:22px 0 8px}
input{width:100%;box-sizing:border-box;height:58px;border:1.5px solid #ddd;border-radius:12px;padding:0 16px;font:inherit;font-size:20px}
input:focus{outline:none;border-color:#edb059;box-shadow:0 0 0 4px rgba(237,176,89,.2)}
button{margin-top:28px;width:100%;height:60px;border-radius:999px;border:2px solid #edb059;background:#edb059;color:#fff;font:inherit;font-size:20px;font-weight:700;cursor:pointer}
.e{margin-top:18px;color:#b42318;font-size:18px}.p{margin-top:18px;font-size:18px;line-height:1.6}
</style>
<form class="box" method="post">
  <div class="k">MARIAGE</div><div class="n"><?php echo esc_html($cfg['s']??'Album de mariage'); ?></div><div class="d"><?php echo esc_html(strtoupper($cfg['d']??'')); ?></div>
  <?php if(!$ready): ?><p class="p">L'album est en préparation.<br>Revenez bientôt !</p>
  <?php else: ?>
  <p class="p">Cet album est privé. Entrez l'identifiant et le mot de passe que vous avez reçus.</p>
  <label class="l" for="u">Identifiant</label><input id="u" name="am_user" autocomplete="username" required>
  <label class="l" for="p">Mot de passe</label><input id="p" name="am_pass" type="password" autocomplete="current-password" required>
  <?php wp_nonce_field('am_login','am_nonce'); ?><input type="hidden" name="am_login" value="1">
  <button type="submit">Entrer dans l'album</button>
  <?php if($err): ?><div class="e">Identifiant ou mot de passe incorrect.</div><?php endif; ?>
  <?php endif; ?>
</form>
<?php else: readfile(AM_DIR.'assets/web.html'); ?>
<script>window.AM_DATA=<?php echo wp_json_encode(am_front_data()); ?>;</script>
<script src="<?php echo esc_url(AM_URL.'assets/shim.js?v='.AM_VER); ?>"></script>
<script src="<?php echo esc_url(AM_URL.'assets/web.js?v='.AM_VER); ?>"></script>
<script src="<?php echo esc_url(AM_URL.'assets/boot.js?v='.AM_VER); ?>"></script>
<script src="<?php echo esc_url(AM_URL.'assets/photos.js?v='.AM_VER); ?>"></script>
<?php endif; ?>
</body></html>
