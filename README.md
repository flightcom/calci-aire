# Page d'invitation Telegram — Calci-Aire

Page en ligne : **https://flightcom.github.io/calci-aire/**

Contenu du dossier :

- `index.html` — page d'accueil en deux étapes (installer Telegram, rejoindre le groupe)
- `qr-page-calci-aire.png` — **le QR à imprimer** : pointe vers la page ci-dessus, 1080×1080 px
- `qr-groupe-telegram.png` — QR du lien d'invitation direct (`https://t.me/+4XMDe5APBuk3Y2Fk`) : à montrer sur écran en séance pour un ajout immédiat, mais à ne pas imprimer

## Pourquoi imprimer le QR de la page et pas celui du lien direct ?

Si le lien d'invitation Telegram est un jour révoqué ou régénéré, un QR imprimé du
lien `t.me` devient définitivement invalide. Le QR de la page, lui, reste valable :
il suffit de mettre à jour le lien dans `index.html` et de pousser (`git push`),
la page se met à jour en une minute.

## En cas de changement du lien d'invitation

1. Remplacer le lien `https://t.me/+…` dans `index.html` (bouton de l'étape 2)
2. `git add . && git commit -m "maj lien invitation" && git push`
3. Régénérer éventuellement `qr-groupe-telegram.png` :

```sh
python3 -m venv /tmp/qrenv && /tmp/qrenv/bin/pip install "qrcode[pil]"
/tmp/qrenv/bin/python3 -c "
import qrcode
from qrcode.constants import ERROR_CORRECT_H
qr = qrcode.QRCode(error_correction=ERROR_CORRECT_H, box_size=24, border=4)
qr.add_data('https://t.me/+NOUVEAU_LIEN')
qr.make(fit=True)
qr.make_image(fill_color='black', back_color='white').save('qr-groupe-telegram.png')
"
```

## Réglage Telegram

« Demandes d'adhésion » est activé sur le lien d'invitation : chaque nouveau membre
doit être approuvé par un admin. La page prévient l'utilisateur que la validation
n'est pas immédiate.
