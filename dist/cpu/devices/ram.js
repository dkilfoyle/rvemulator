"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ram = void 0;
const memory_1 = require("./memory");
class Ram extends memory_1.MemoryDevice {
    constructor(numBytes, startAddress) {
        super({
            start: startAddress,
            end: startAddress + numBytes - 1,
            name: "ram",
            remap: true,
        });
        this.dataView = new DataView(new ArrayBuffer(numBytes));
    }
    readInt8(address) {
        return this.dataView.getInt8(this.getDeviceAddress(address));
    }
    readInt16(address) {
        return this.dataView.getInt16(this.getDeviceAddress(address), true);
    }
    readInt32(address) {
        return this.dataView.getInt32(this.getDeviceAddress(address), true);
    }
    readUint8(address) {
        return this.dataView.getUint8(this.getDeviceAddress(address));
    }
    readUint16(address) {
        return this.dataView.getUint16(this.getDeviceAddress(address), true);
    }
    readUint32(address) {
        return this.dataView.getUint32(this.getDeviceAddress(address), true);
    }
    writeInt8(address, value) {
        this.dataView.setInt8(this.getDeviceAddress(address), value);
    }
    writeInt16(address, value) {
        this.dataView.setInt16(this.getDeviceAddress(address), value, true);
    }
    writeInt32(address, value) {
        this.dataView.setInt32(this.getDeviceAddress(address), value, true);
    }
    writeUint8(address, value) {
        this.dataView.setUint8(this.getDeviceAddress(address), value);
    }
    writeUint16(address, value) {
        this.dataView.setUint16(this.getDeviceAddress(address), value, true);
    }
    writeUint32(address, value) {
        this.dataView.setUint32(this.getDeviceAddress(address), value, true);
    }
}
exports.Ram = Ram;
