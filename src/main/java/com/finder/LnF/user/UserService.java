package com.finder.LnF.user;

import com.finder.LnF.auth.AuthRequest;
import com.finder.LnF.utils.ApiResponse;
import com.finder.LnF.utils.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class UserService implements UserDetailsService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public ResponseEntity<ApiResponse<?>> registerUser(AuthRequest authRequest) {
        return register(authRequest, "USER", "Registered successfully", "Username already exists, choose another one");
    }

    public ResponseEntity<ApiResponse<?>> registerSeeker(AuthRequest authRequest) {
        return register(authRequest, "SEEKER", "Seeker registered. You will be notified when your document is found.", "Document number already registered");
    }

    public ResponseEntity<ApiResponse<?>> registerAdmin(AuthRequest authRequest) {
        return register(authRequest, "ADMIN", "Admin created successfully!", "Username already taken, choose a different one");
    }

    private ResponseEntity<ApiResponse<?>> register(AuthRequest req, String type, String successMsg, String conflictMsg) {
        if (userRepository.findByUsername(req.getUsername()).isPresent()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.builder().statusCode(400).message(conflictMsg).build());
        }
        User user = User.builder()
                .username(req.getUsername())
                .password(passwordEncoder.encode(req.getPassword()))
                .userType(type)
                .build();
        userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.builder().statusCode(201).message(successMsg).entity(user).build());
    }

    @Override
    public User loadUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }

    public ResponseEntity<ApiResponse<?>> deleteUser(String username) {
        String principal = SecurityUtils.getPrincipal();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new NoSuchElementException("User not found"));

        if ("USER".equals(user.getUserType()) && user.getUsername().equals(principal)) {
            userRepository.delete(user);
            return ResponseEntity.ok(ApiResponse.builder().statusCode(200).message("Account deleted").build());
        }
        return ResponseEntity.badRequest()
                .body(ApiResponse.builder().statusCode(400).message("Cannot delete this account").build());
    }

    public ResponseEntity<ApiResponse<?>> adminDeleteUser(String username) {
        String principal = SecurityUtils.getPrincipal();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new NoSuchElementException("User not found"));

        if ("ADMIN".equals(user.getUserType()) || user.getUsername().equals(principal)) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.builder().statusCode(400).message("User cannot be deleted").build());
        }
        userRepository.delete(user);
        return ResponseEntity.ok(ApiResponse.builder().statusCode(200).message("User has been deleted").build());
    }
}
