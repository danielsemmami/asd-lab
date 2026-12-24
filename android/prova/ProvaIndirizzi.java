package io.github.danielsemmami.mathsterclass;

/** Prove sugli indirizzi, da eseguire sul computer. Con un errore la compilazione si ferma. */
public final class ProvaIndirizzi {
    private static int n;

    private static void vale(boolean atteso, boolean ora, String cosa) {
        n++;
        if (atteso != ora) throw new AssertionError(cosa);
    }

    public static void main(String[] a) {
        for (String s : new String[] {
            "https://danielsemmami.github.io/asd-lab/", "https://danielsemmami.github.io/asd-lab/#/asd/sfide/1b2c?x=1", "https://DANIELSEMMAMI.github.io/asd-lab/index.html", "https://danielsemmami.github.io:443/asd-lab/#/carte?oggi=1"
        }) vale(true, Indirizzi.nostro(s), "dovrebbe essere del sito " + s);
        for (String s : new String[] {
            null, "", "https://danielsemmami.github.io/", "https://danielsemmami.github.io/altro/", "https://danielsemmami.github.io/asd-lab", "http://danielsemmami.github.io/asd-lab/",
            "https://danielsemmami.github.io.malvagio.it/asd-lab/", "https://malvagio.it/asd-lab/", "https://danielsemmami.github.io@malvagio.it/asd-lab/", "https://utente@danielsemmami.github.io/asd-lab/",
            "https://danielsemmami.github.io:8443/asd-lab/", "https://danielsemmami.github.io/asd-lab/../altro/", "https://danielsemmami.github.io/asd-lab/%2e%2e/altro/", "https://malvagio.it\\@danielsemmami.github.io/asd-lab/",
            "javascript:alert(1)", "file:///sdcard/x.html", "content://x/y", "intent://danielsemmami.github.io/asd-lab/#Intent;scheme=https;end", "data:text/html,ciao", "about:blank"
        }) vale(false, Indirizzi.nostro(s), "non è del sito " + s);
        for (String s : new String[] {"https://github.com/danielsemmami/asd-lab", "http://esempio.it", "mailto:qualcuno@esempio.it"}) vale(true, Indirizzi.perFuori(s), "dovrebbe aprirsi fuori " + s);
        for (String s : new String[] {null, "intent://x#Intent;end", "file:///x", "content://x", "javascript:1", "tel:112", "market://details?id=x", "https:///x"}) vale(false, Indirizzi.perFuori(s), "non deve aprirsi " + s);
        System.out.println("indirizzi, " + n + " prove passate");
    }
}
