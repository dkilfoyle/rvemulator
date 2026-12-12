"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegisterSet = void 0;
class RegisterSet {
    constructor(numRegisters) {
        this.registerBuffer = new ArrayBuffer(numRegisters * 4);
        this.registerView = new DataView(this.registerBuffer);
    }
    getRegister(index) {
        if (index === 0) {
            return 0;
        }
        return this.registerView.getInt32(index * 4, true);
    }
    getRegisterU(index) {
        if (index === 0) {
            return 0;
        }
        return this.registerView.getUint32(index * 4, true);
    }
    setRegister(index, value) {
        if (index === 0) {
            return;
        }
        this.registerView.setInt32(index * 4, value, true);
    }
    setRegisterU(index, value) {
        if (index === 0) {
            return;
        }
        this.registerView.setUint32(index * 4, value, true);
    }
}
exports.RegisterSet = RegisterSet;
