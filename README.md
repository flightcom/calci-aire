# Page d'invitation Telegram du club

Contenu du dossier :

- `index.html` — page d'accueil en deux étapes (installer Telegram, rejoindre le groupe)
- `qr-groupe-telegram.png` — QR code du lien d'invitation direct (`https://t.me/+4XMDe5APBuk3Y2Fk`), 984×984 px, qualité impression

## Héberger la page sur GitHub Pages (gratuit)

```sh
cd club-telegram
git init && git add . && git commit -m "Page invitation Telegram"
gh repo create club-telegram --public --source=. --push
gh api repos/{owner}/club-telegram/pages -X POST -f 'source[branch]=main' -f 'source[path]=/'
```

La page sera disponible sous `https://<votre-compte>.github.io/club-telegram/` après une ou deux minutes.

## Générer le QR code final (celui à imprimer)

Une fois la page en ligne, générez un QR pointant vers **l'URL de la page** (et non vers le lien t.me) :

```sh
python3 -m venv /tmp/qrenv && /tmp/qrenv/bin/pip install "qrcode[pil]"
/tmp/qrenv/bin/python3 -c "
import qrcode
from qrcode.constants import ERROR_CORRECT_H
qr = qrcode.QRCode(error_correction=ERROR_CORRECT_H, box_size=24, border=4)
qr.add_data('https://VOTRE-COMPTE.github.io/club-telegram/')
qr.make(fit=True)
qr.make_image(fill_color='black', back_color='white').save('qr-page-club.png')
"
```

## Important : quel QR imprimer ?

Imprimez de préférence le QR **de la page**, pas celui du lien t.me direct :

- Si vous révoquez ou régénérez le lien d'invitation dans Telegram, un QR imprimé du lien t.me devient définitivement invalide.
- Le QR de la page, lui, reste valable : il suffit de mettre à jour le lien dans `index.html`.

Le fichier `qr-groupe-telegram.png` (lien direct) reste pratique pour un usage ponctuel : le montrer sur votre téléphone en séance pour faire rejoindre quelqu'un immédiatement.

## À personnaliser dans `index.html`

- Le titre `🪂 Groupe Telegram du club` (mettez le nom du club)
- Le contact d'aide dans le pied de page
- Le lien d'invitation si vous le régénérez un jour

## Réglage recommandé dans Telegram

Sur le lien d'invitation (groupe → Liens d'invitation → modifier) : activez
**« Demandes d'adhésion »** pour qu'un admin valide chaque nouveau membre.
La page `index.html` prévient déjà l'utilisateur que la validation n'est pas immédiate.
