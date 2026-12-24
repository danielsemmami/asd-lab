import com.android.apksig.ApkSigner;
import com.android.apksig.ApkVerifier;
import com.android.apksig.KeyConfig;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.file.Files;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.cert.X509Certificate;
import java.util.Collections;
import java.util.List;
import java.util.zip.CRC32;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import java.util.zip.ZipOutputStream;

/** Mette il codice dentro il pacchetto delle risorse, lo firma e controlla la firma. */
public final class Confeziona {
    public static void main(String[] a) throws Exception {
        File risorse = new File(a[0]), codice = new File(a[1]), chiavi = new File(a[2]), esce = new File(a[4]);
        char[] parola = Files.readString(new File(a[3]).toPath()).trim().toCharArray();
        File grezzo = new File(esce.getPath() + ".grezzo");
        try (ZipFile da = new ZipFile(risorse); ZipOutputStream su = new ZipOutputStream(new FileOutputStream(grezzo))) {
            for (ZipEntry e : Collections.list(da.entries())) metti(su, e.getName(), da.getInputStream(e).readAllBytes(), e.getMethod() == ZipEntry.STORED);
            metti(su, "classes.dex", Files.readAllBytes(codice.toPath()), false);
        }
        KeyStore k = KeyStore.getInstance("PKCS12");
        try (InputStream in = new FileInputStream(chiavi)) {
            k.load(in, parola);
        }
        String nome = k.aliases().nextElement();
        X509Certificate c = (X509Certificate) k.getCertificate(nome);
        ApkSigner.SignerConfig chi = new ApkSigner.SignerConfig.Builder("MATHSTER", new KeyConfig.Jca((PrivateKey) k.getKey(nome, parola)), List.of(c)).build();
        new ApkSigner.Builder(List.of(chi)).setInputApk(grezzo).setOutputApk(esce).setMinSdkVersion(24)
                .setV1SigningEnabled(false).setV2SigningEnabled(true).setV3SigningEnabled(true).build().sign();
        Files.delete(grezzo.toPath());
        ApkVerifier.Result r = new ApkVerifier.Builder(esce).setMinCheckedPlatformVersion(24).build().verify();
        if (!r.isVerified()) throw new IllegalStateException("firma non valida " + r.getErrors());
        System.out.println("firma valida, v2 " + r.isVerifiedUsingV2Scheme() + ", v3 " + r.isVerifiedUsingV3Scheme());
        StringBuilder s = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(c.getEncoded())) s.append(String.format("%02X", b));
        System.out.println("certificato SHA-256 " + s);
    }

    private static void metti(ZipOutputStream su, String nome, byte[] dati, boolean intero) throws Exception {
        ZipEntry e = new ZipEntry(nome);
        e.setTime(315532800000L); // data fissa: stesso codice, stesso file
        if (intero) {
            CRC32 crc = new CRC32();
            crc.update(dati);
            e.setMethod(ZipEntry.STORED);
            e.setSize(dati.length);
            e.setCompressedSize(dati.length);
            e.setCrc(crc.getValue());
        }
        su.putNextEntry(e);
        su.write(dati);
        su.closeEntry();
    }
}
