package com.finder.LnF.auth;

import com.finder.LnF.user.UserService;
import com.finder.LnF.utils.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/authentication")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "User registration and login")
public class AuthController {
    private final AuthService authService;
    private final UserService userService;

    @Operation(summary = "Login and receive a JWT token")
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<?>> login(@Valid @RequestBody AuthRequest authRequest) {
        return authService.login(authRequest);
    }

    @Operation(summary = "Exchange a refresh token for a new access token")
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<?>> refresh(@RequestParam String refreshToken) {
        return authService.refresh(refreshToken);
    }

    @Operation(summary = "Register a finder account")
    @PostMapping("/user/signup")
    public ResponseEntity<ApiResponse<?>> registerUser(@Valid @RequestBody AuthRequest authRequest) {
        return userService.registerUser(authRequest);
    }

    @Operation(summary = "Register a seeker account (document number as username, DOB as password)")
    @PostMapping("/seeker/signup")
    public ResponseEntity<ApiResponse<?>> registerSeeker(@Valid @RequestBody AuthRequest authRequest) {
        return userService.registerSeeker(authRequest);
    }

    @Operation(summary = "Register an admin account (ADMIN only)")
    @PostMapping("/admin/register")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<ApiResponse<?>> registerAdmin(@Valid @RequestBody AuthRequest authRequest) {
        return userService.registerAdmin(authRequest);
    }

    @Operation(summary = "Delete own account")
    @DeleteMapping("/user/self-delete")
    public ResponseEntity<ApiResponse<?>> deleteUser(@RequestParam String username) {
        return userService.deleteUser(username);
    }

    @Operation(summary = "Admin deletes any non-admin user")
    @DeleteMapping("/admin/delete-user")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<ApiResponse<?>> adminDeleteUser(@RequestParam String username) {
        return userService.adminDeleteUser(username);
    }
}
