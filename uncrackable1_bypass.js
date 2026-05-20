Java.perform(function () {
    console.log("[*] Injection du script de bypass UnCrackable...");

    // Cible la classe principale de détection
    var MainActivity = Java.use("owasp.mstg.uncrackable1.MainActivity");
    
    // On intercepte la méthode qui affiche l'alerte de Root pour l'empêcher de couper l'application
    MainActivity.a.implementation = function (s) {
        console.log("[+] Détection de Root interceptée ! Message masqué : " + s);
        // On ne fait rien ici au lieu d'appeler l'affichage qui ferme l'application
    };
});
