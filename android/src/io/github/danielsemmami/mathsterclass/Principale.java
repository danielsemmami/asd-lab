package io.github.danielsemmami.mathsterclass;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * Il sito a schermo intero, con la sua icona. Non c'è nessun ponte fra la pagina e il
 * telefono: la pagina può solo chiedere di condividere un testo o di scegliere una foto,
 * e in tutti e due i casi decide la persona.
 */
public final class Principale extends Activity {
    private static final int SCEGLI_FOTO = 1;
    private static final String DOVE = "dove";

    private FrameLayout base;
    private WebView web;
    private View senzaRete;
    private ValueCallback<Uri[]> attesaFoto;
    private boolean fallita;

    @Override
    protected void onCreate(Bundle stato) {
        super.onCreate(stato);
        base = new FrameLayout(this);
        base.setBackgroundColor(getColor(R.color.carta));
        senzaRete = avvisoSenzaRete();
        rispettaBordi();
        setContentView(base);
        prepara();
        String prima = stato == null ? null : stato.getString(DOVE);
        web.loadUrl(Indirizzi.nostro(prima) ? prima : da(getIntent()));
    }

    /** Il link con cui si è aperta l'app, se è del sito. Altrimenti la pagina iniziale. */
    private static String da(Intent i) {
        String url = i == null || i.getData() == null ? null : i.getDataString();
        return Indirizzi.nostro(url) ? url : Indirizzi.CASA;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (i.getData() != null) web.loadUrl(da(i));
    }

    /** Le barre del telefono, la tacca della fotocamera e la tastiera non coprono la pagina. */
    private void rispettaBordi() {
        base.setOnApplyWindowInsetsListener((v, bordi) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = bordi.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(bordi.getSystemWindowInsetLeft(), bordi.getSystemWindowInsetTop(), bordi.getSystemWindowInsetRight(), bordi.getSystemWindowInsetBottom());
            return bordi.consumeSystemWindowInsets();
        });
    }

    private void prepara() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.carta));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // qui stanno l'accesso e i progressi da salvare
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setTextZoom(Math.min(115, s.getTextZoom())); // caratteri più grandi sì, ma senza rompere le figure
        s.setUserAgentString(s.getUserAgentString() + " MathsterclassApp/" + getString(R.string.versione));
        if (Build.VERSION.SDK_INT >= 26) s.setSafeBrowsingEnabled(true);
        web.setWebViewClient(new Pagine());
        web.setWebChromeClient(new Finestre());
        base.addView(web, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    private void fuori(Intent i) {
        try {
            startActivity(i);
        } catch (ActivityNotFoundException | SecurityException e) {
            // nessuna app sa aprirlo: si resta dove si è
        }
    }

    /* ---------------------------------------------------------- navigazione */
    private final class Pagine extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            String url = r.getUrl().toString();
            if (Indirizzi.nostro(url)) return false;
            if (!r.isForMainFrame()) return true; // il sito non ha riquadri di altri siti
            if (url.startsWith(Indirizzi.CONDIVIDI)) {
                String testo = Uri.decode(url.substring(Indirizzi.CONDIVIDI.length()));
                if (!testo.isEmpty() && testo.length() < 2000)
                    fuori(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, testo), null));
            } else if (Indirizzi.perFuori(url)) {
                fuori(new Intent(Intent.ACTION_VIEW, r.getUrl()).addCategory(Intent.CATEGORY_BROWSABLE));
            }
            return true;
        }

        @Override
        public void onPageStarted(WebView v, String url, android.graphics.Bitmap icona) {
            fallita = false;
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (!r.isForMainFrame()) return;
            fallita = true;
            senzaRete.setVisibility(View.VISIBLE);
        }

        @Override
        public void onPageFinished(WebView v, String url) {
            if (!fallita) senzaRete.setVisibility(View.GONE);
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            // il telefono ha chiuso la pagina per liberare memoria: si riparte da dove si era
            String url = v.getUrl();
            base.removeView(v);
            v.destroy();
            prepara();
            web.loadUrl(Indirizzi.nostro(url) ? url : Indirizzi.CASA);
            return true;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (senzaRete.getVisibility() == View.VISIBLE) {
            super.onBackPressed();
            return;
        }
        // prima si chiude il menu o la finestra aperta sopra la pagina, poi si torna indietro
        web.evaluateJavascript("!!window.mathsterclassIndietro && window.mathsterclassIndietro()", chiuso -> {
            if ("true".equals(chiuso)) return;
            if (web.canGoBack()) web.goBack();
            else super.onBackPressed();
        });
    }

    /* ------------------------------------------------- foto per i laboratori */
    private final class Finestre extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> pronta, FileChooserParams p) {
            if (attesaFoto != null) attesaFoto.onReceiveValue(null);
            attesaFoto = pronta;
            Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
            try {
                startActivityForResult(Intent.createChooser(i, null), SCEGLI_FOTO);
            } catch (ActivityNotFoundException e) {
                attesaFoto = null;
                return false;
            }
            return true;
        }
    }

    @Override
    protected void onActivityResult(int chi, int esito, Intent dati) {
        super.onActivityResult(chi, esito, dati);
        if (chi != SCEGLI_FOTO || attesaFoto == null) return;
        Uri foto = esito == RESULT_OK && dati != null ? dati.getData() : null;
        // un'altra app non deve poter indicare un file privato di questa
        boolean buona = foto != null && "content".equals(foto.getScheme());
        attesaFoto.onReceiveValue(buona ? new Uri[] {foto} : null);
        attesaFoto = null;
    }

    /* ----------------------------------------------------- senza connessione */
    private View avvisoSenzaRete() {
        float d = getResources().getDisplayMetrics().density;
        int m = Math.round(28 * d);
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setGravity(Gravity.CENTER);
        l.setPadding(m, m, m, m);
        l.setBackgroundColor(getColor(R.color.carta));
        l.setClickable(true);
        TextView titolo = new TextView(this);
        titolo.setText(R.string.senza_rete);
        titolo.setTextSize(24);
        titolo.setTextColor(getColor(R.color.inchiostro));
        titolo.setGravity(Gravity.CENTER);
        TextView testo = new TextView(this);
        testo.setText(R.string.senza_rete_testo);
        testo.setTextSize(17);
        testo.setTextColor(getColor(R.color.inchiostro));
        testo.setGravity(Gravity.CENTER);
        testo.setPadding(0, m / 3, 0, m);
        Button riprova = new Button(this);
        riprova.setText(R.string.riprova);
        riprova.setAllCaps(false);
        riprova.setTextSize(17);
        riprova.setOnClickListener((v) -> web.loadUrl(Indirizzi.nostro(web.getUrl()) ? web.getUrl() : Indirizzi.CASA));
        l.addView(titolo);
        l.addView(testo);
        l.addView(riprova, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        l.setVisibility(View.GONE);
        base.addView(l, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        return l;
    }

    /* ------------------------------------------------------------ vita breve */
    @Override
    protected void onSaveInstanceState(Bundle stato) {
        super.onSaveInstanceState(stato);
        // basta l'indirizzo: tutto il resto è già salvato dal sito
        stato.putString(DOVE, web.getUrl());
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        base.removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
