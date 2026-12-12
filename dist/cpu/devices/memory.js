"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Memory = exports.MemoryDevice = void 0;
class MemoryDevice {
    constructor(params) {
        var _a, _b;
        this.start = params.start;
        this.end = params.end;
        this.remap = (_a = params.remap) !== null && _a !== void 0 ? _a : true;
        this.name = params.name;
        this.machineOnly = (_b = params.machineOnly) !== null && _b !== void 0 ? _b : false;
    }
    getDeviceAddress(memoryAddress) {
        return this.remap ? memoryAddress - this.start : memoryAddress;
    }
    readInt8(address) {
        throw Error(`readInt8 not implemented for device ${this.name}`);
    }
    writeInt8(address, value) {
        throw Error(`writeInt8 not implemented for device ${this.name}`);
    }
    readUint8(address) {
        throw Error(`readUint8 not implemented for device ${this.name}`);
    }
    writeUint8(address, value) {
        throw Error(`writeUint8 not implemented for device ${this.name}`);
    }
    readInt16(address) {
        throw Error(`readInt16 not implemented for device ${this.name}`);
    }
    writeInt16(address, value) {
        throw Error(`writeInt16 not implemented for device ${this.name}`);
    }
    readUint16(address) {
        throw Error(`readUint16 not implemented for device ${this.name}`);
    }
    writeUint16(address, value) {
        throw Error(`writeUint16 not implemented for device ${this.name}`);
    }
    readInt32(address) {
        throw Error(`readInt32 not implemented for device ${this.name}`);
    }
    writeInt32(address, value) {
        throw Error(`writeInt32 not implemented for device ${this.name}`);
    }
    readUint32(address) {
        throw Error(`readUint32 not implemented for device ${this.name}`);
    }
    writeUint32(address, value) {
        throw Error(`writeUint32 not implemented for device ${this.name}`);
    }
}
exports.MemoryDevice = MemoryDevice;
class Memory {
    constructor() {
        this.devices = [];
    }
    addMappedDevice(device) {
        this.devices.unshift(device);
        return () => {
            this.devices = this.devices.filter((x) => x !== device);
        };
    }
    getMappedDevice(address) {
        let region = this.devices.find((r) => address >= r.start && address <= r.end);
        if (!region) {
            throw new Error(`No memory region found for address ${address}`);
        }
        return region;
    }
    readInt16(address) {
        const device = this.getMappedDevice(address);
        return device.readInt16(address);
    }
    readUint16(address) {
        const device = this.getMappedDevice(address);
        return device.readUint16(address);
    }
    readInt8(address) {
        const device = this.getMappedDevice(address);
        return device.readInt8(address);
    }
    readUint8(address) {
        const device = this.getMappedDevice(address);
        return device.readUint8(address);
    }
    readInt32(address) {
        const device = this.getMappedDevice(address);
        return device.readInt32(address);
    }
    readUint32(address) {
        const device = this.getMappedDevice(address);
        return device.readUint32(address);
    }
    writeInt16(address, value) {
        // TODO: check value in range
        const device = this.getMappedDevice(address);
        return device.writeInt16(address, value);
    }
    writeUint16(address, value) {
        const device = this.getMappedDevice(address);
        return device.writeUint16(address, value);
    }
    writeInt8(address, value) {
        const device = this.getMappedDevice(address);
        return device.writeInt8(address, value);
    }
    writeUint8(address, value) {
        const device = this.getMappedDevice(address);
        return device.writeUint8(address, value);
    }
    writeInt32(address, value) {
        const device = this.getMappedDevice(address);
        return device.writeInt32(address, value);
    }
    writeUint32(address, value) {
        const device = this.getMappedDevice(address);
        return device.writeUint32(address, value);
    }
}
exports.Memory = Memory;
