# OBJECTION — Runtime Mobile Exploration & Bypass Root

> Guide complet pour utiliser **Objection** (basé sur Frida) afin d'explorer et de contourner les mécanismes de sécurité d'applications Android à l'exécution.

---

## Qu'est-ce qu'Objection ?

### 1. Aide et options disponibles

![Objection --help](images/swappy-20260520-175041.png)

**Objection** est un framework d'exploration mobile à l'exécution (*Runtime Mobile Exploration*) développé par `@leonjza` de `@sensepost`. Il s'appuie sur **Frida** pour instrumenter les applications sans nécessiter de root.

```bash
objection --help
```

Principales options :
| Option | Description |
|--------|-------------|
| `-N, --network` | Connexion via réseau (au lieu d'USB) |
| `-n, --name TEXT` | Nom ou bundle identifier de l'app cible |
| `-S, --serial TEXT` | Numéro de série du device |
| `-s, --spawn` | Spawn (démarrer) la cible |
| `-f, --foremost` | Utiliser l'application au premier plan |

Commandes principales : `api`, `patchapk`, `run`, `signapk`, `start`, `version`

---

## Mise en place de l'environnement

### 2. Déploiement de frida-server sur l'émulateur

![Push frida-server et démarrage](images/swappy-20260520-180628.png)

Même procédure que pour Medusa — on copie et on démarre `frida-server` en root sur l'émulateur x86_64 :

```bash
adb shell getprop ro.product.cpu.abi   # → x86_64
cp ../frida_lab/frida_lab/frida-server .
adb push frida-server /data/local/tmp/
adb shell chmod 755 /data/local/tmp/frida-server
adb root   # restarting adbd as root
adb shell "/data/local/tmp/frida-server -l 0.0.0.0"
```

> Le premier démarrage échoue à cause de SELinux (`Permission denied`). On relance `adb root` puis on redémarre le serveur.

---

### 3. Port forwarding et liste des processus

![Port forwarding et frida-ps](images/swappy-20260520-180713.png)

On ouvre les ports Frida et on vérifie les processus actifs :

```bash
adb forward tcp:27042 tcp:27042
adb forward tcp:27043 tcp:27043
frida-ps -Uai
```

Applications détectées en cours d'exécution :

| PID | Nom | Package |
|-----|-----|---------|
| 5534 | Chrome | com.android.chrome |
| 5092 | Google | com.google.android.googlequicksearchbox |
| 5445 | Phone | com.google.android.dialer |
| 5444 | Photos | com.google.android.apps.photos |
| 1843 | SIM Toolkit | com.android.stk |
| 5623 | Settings | com.android.settings |

---

## Tests sur des applications réelles

### 4. Lancement de YouTube sur l'émulateur

![YouTube splash screen](images/swappy-20260520-181209.png)

L'application **YouTube** (`com.google.android.youtube`) est lancée sur l'émulateur Android. On la voit démarrer avec son écran de splash. Elle servira de première cible pour tester Objection.

---

### 5. Tentative de bypass root via Objection sur YouTube

![Erreur objection root disable](images/swappy-20260520-181241.png)

On tente d'attacher Objection à YouTube avec la commande de désactivation de la détection root au démarrage :

```bash
objection -s --name com.google.android.youtube start --startup-command "android root disable"
```

La commande échoue avec une `frida.core.RPCException` :

```
Error: Unable to find copied methods in java/lang/Thread; please file...
api.android_root_detection_disable()
```

> Cette erreur indique une incompatibilité entre la version d'Objection et l'API Frida pour cette version d'Android (SDK 37). La commande `android root disable` ne fonctionne pas directement ici.

---

### 6. Installation de l'application OWASP UnCrackable Level 1

![Installation UnCrackable-Level1.apk](images/swappy-20260520-181735.png)

On installe l'APK de challenge OWASP **UnCrackable Level 1** comme cible de démonstration :

```bash
adb install UnCrackable-Level1.apk
# → Performing Streamed Install
# → Success

frida-ps -Uai | grep -i uncrackable
# → Uncrackable1    owasp.mstg.uncrackable1
```

L'application est bien installée et détectée par Frida sous le package `owasp.mstg.uncrackable1`.

---

### 7. Injection d'un script de bypass via Objection

![Objection avec startup-script sur UnCrackable1](images/swappy-20260520-182309.png)

On lance Objection en injectant un script de bypass personnalisé **au démarrage** de l'application :

```bash
objection -s --name owasp.mstg.uncrackable1 start --startup-script uncrackable1_bypass.js
```

Objection v**1.12.4** s'attache à l'application sur **Android 17** via USB :

```
owasp.mstg.uncrackable1 (pause) on (Android: 17) [usb] #
(session detach message) process-terminated
owasp.mstg.uncrackable1 (pause) on (Android: 17) [usb] #
```

Le script `uncrackable1_bypass.js` est chargé et exécuté dès le spawn de l'application, permettant de contourner les vérifications de root intégrées dans UnCrackable Level 1.

---

## Résumé de l'environnement

| Composant | Version / Info |
|-----------|----------------|
| Objection | v1.12.4 |
| Frida | 17.9.10 |
| ADB | 1.0.41 |
| Android SDK | 37 (Android 17) |
| Architecture | x86_64 |
| App cible principale | owasp.mstg.uncrackable1 |

---

## Stack technique

- **[Objection](https://github.com/sensepost/objection)** — Runtime Mobile Exploration, by @leonjza / @sensepost
- **[Frida](https://frida.re/)** — Dynamic instrumentation toolkit
- **[OWASP MSTG UnCrackable](https://github.com/OWASP/owasp-mastg/tree/master/Crackmes)** — Applications de challenge pour la sécurité mobile
- **ADB** — Android Debug Bridge
