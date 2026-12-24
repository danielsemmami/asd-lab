package io.github.danielsemmami.mathsterclass;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;

/** Quali indirizzi si aprono dentro l'app. Gli altri vanno al browser, oppure da nessuna parte. */
final class Indirizzi {
    static final String CASA = "https://danielsemmami.github.io/mathsterclass/";
    /** La pagina chiede di aprire la finestra di condivisione del telefono. Dopo i due punti c'è solo testo. */
    static final String CONDIVIDI = "condividi:";
    private static final String HOST = "danielsemmami.github.io";
    private static final String CARTELLA = "/mathsterclass/";

    private Indirizzi() {}

    private static URI leggi(String url) {
        if (url == null || url.length() > 4000) return null;
        // il browser legge la barra rovesciata come una barra normale, qui invece non si accetta
        if (url.indexOf('\\') >= 0) return null;
        try {
            return new URI(url);
        } catch (URISyntaxException e) {
            return null;
        }
    }

    /** Solo il sito, solo con https, senza nomi utente o porte nell'indirizzo. */
    static boolean nostro(String url) {
        URI u = leggi(url);
        if (u == null || u.getScheme() == null || u.getHost() == null) return false;
        String via = u.getRawPath() == null ? "" : u.getRawPath();
        String chiara = via.toLowerCase(Locale.ROOT);
        return u.getScheme().equalsIgnoreCase("https")
                && u.getHost().equalsIgnoreCase(HOST)
                && (u.getPort() == -1 || u.getPort() == 443)
                && u.getRawUserInfo() == null
                && via.startsWith(CARTELLA)
                && !chiara.contains("..")
                && !chiara.contains("%2e")
                && !chiara.contains("%2f")
                && !chiara.contains("%5c");
    }

    /** Un link esterno può solo aprire una pagina o scrivere una mail. Niente intent, file o altre app. */
    static boolean perFuori(String url) {
        URI u = leggi(url);
        if (u == null || u.getScheme() == null) return false;
        String s = u.getScheme().toLowerCase(Locale.ROOT);
        return (s.equals("https") || s.equals("http")) && u.getHost() != null || s.equals("mailto");
    }
}
