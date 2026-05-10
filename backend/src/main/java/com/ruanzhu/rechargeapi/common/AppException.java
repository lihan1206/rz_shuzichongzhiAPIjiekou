package com.ruanzhu.rechargeapi.common;

public class AppException extends RuntimeException {

    private final int code;

    public AppException(int code, String message) {
        super(message);
        this.code = code;
    }

    public AppException(String message) {
        this(400, message);
    }

    public int getCode() {
        return code;
    }
}
