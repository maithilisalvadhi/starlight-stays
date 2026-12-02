
package com.starlight.security;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Service;

import com.nimbusds.jose.jwk.source.ImmutableSecret;

@Service
public class JwtService {

    private final JwtEncoder jwtEncoder;

    public JwtService(@Value("${jwt.secret}") String secret) {

        SecretKey key = new SecretKeySpec(
            secret.getBytes(),
            "HmacSHA256"
        );

        this.jwtEncoder = new NimbusJwtEncoder(
            new ImmutableSecret<>(key)
        );
    }

    public String generateToken(Long userId, String email, String role) {

        Instant now = Instant.now();

        JwtClaimsSet claims = JwtClaimsSet.builder()
            .issuer("starlight-hospitality")
            .issuedAt(now)
            .expiresAt(now.plus(24, ChronoUnit.HOURS))
            .subject(String.valueOf(userId))
            .claim("email", email)
            .claim("role", role)
            .build();

        return jwtEncoder.encode(
            JwtEncoderParameters.from(
                org.springframework.security.oauth2.jwt
                    .JwsHeader.with(MacAlgorithm.HS256).build(),
                claims
            )
        ).getTokenValue();
    }
}
