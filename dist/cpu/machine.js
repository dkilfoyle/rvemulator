"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.machine = exports.Machine = void 0;
const cpu_1 = require("./cpu");
const memory_1 = require("./devices/memory");
const ram_1 = require("./devices/ram");
const uart_1 = require("./devices/uart");
const registers_1 = require("./registers");
class Machine {
    constructor() {
        this.memory = new memory_1.Memory();
        this.memory.addMappedDevice(new ram_1.Ram(64 * 1024, 0x80000000));
        this.memory.addMappedDevice(new uart_1.Uart(0x1000));
        this.registerSet = new registers_1.RegisterSet(32);
        this.cpu = new cpu_1.CPU(this, 0x80000000);
    }
    loadBin(bin) {
        const ram = this.memory.getMappedDevice(0x80000000);
        ram.dataView = new DataView(bin);
    }
}
exports.Machine = Machine;
exports.machine = new Machine();
