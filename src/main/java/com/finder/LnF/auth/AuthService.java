package com.finder.LnF.auth;

import com.finder.LnF.token.JwtUtil;
import com.finder.LnF.token.refresh.RefreshTokenService;
import com.finder.LnF.utils.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final RefreshTokenService refreshTokenService;

    public ResponseEntity<ApiResponse<?>> login(AuthRequest authRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(authRequest.getUsername(), authRequest.getPassword())
            );
            if (authentication.isAuthenticated()) {
                String accessToken = jwtUtil.generateToken(authRequest.getUsername());
                String refreshToken = refreshTokenService.createRefreshToken(authRequest.getUsername()).getToken();
                return ResponseEntity.ok(ApiResponse.builder()
                        .statusCode(HttpStatus.OK.value())
                        .message("Success!")
                        .entity(new AuthResponse(accessToken, refreshToken))
                        .build());
            }
        } catch (BadCredentialsException ignored) {}

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.builder().statusCode(401).message("Invalid credentials").build());
    }

    public ResponseEntity<ApiResponse<?>> refresh(String refreshToken) {
        try {
            var rt = refreshTokenService.validateRefreshToken(refreshToken);
            String newAccessToken = jwtUtil.generateToken(rt.getUsername());
            return ResponseEntity.ok(ApiResponse.builder()
                    .statusCode(200)
                    .message("Token refreshed")
                    .entity(Map.of("accessToken", newAccessToken))
                    .build());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.builder().statusCode(401).message(ex.getMessage()).build());
        }
    }
}
