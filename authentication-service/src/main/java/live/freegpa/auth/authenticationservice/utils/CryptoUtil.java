package live.freegpa.auth.authenticationservice.utils;

import java.security.SecureRandom;
import java.util.Base64;

public class CryptoUtil {

    CryptoUtil() {}
    private static final SecureRandom secureRandom = new SecureRandom(); //threadsafe
    private static final Base64.Encoder base64Encoder = Base64.getUrlEncoder(); //threadsafe and URL safe

    public static String generateSecureString(int byteLength) {
        byte[] randomBytes = new byte[byteLength];
        secureRandom.nextBytes(randomBytes);
        return base64Encoder.encodeToString(randomBytes); // Convert to base64 string
    }
}
