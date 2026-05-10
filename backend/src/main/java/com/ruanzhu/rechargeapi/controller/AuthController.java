package com.ruanzhu.rechargeapi.controller;

import com.ruanzhu.rechargeapi.common.ApiResponse;
import com.ruanzhu.rechargeapi.dto.AuthResponse;
import com.ruanzhu.rechargeapi.dto.LoginRequest;
import com.ruanzhu.rechargeapi.dto.RegisterRequest;
import com.ruanzhu.rechargeapi.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ApiResponse.success("注册成功", authService.register(request));
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.success("登录成功", authService.login(request));
    }
}
