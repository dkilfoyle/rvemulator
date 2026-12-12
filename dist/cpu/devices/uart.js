"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Uart = void 0;
const memory_1 = require("./memory");
class Uart extends memory_1.MemoryDevice {
    constructor(address) {
        super({
            name: "uart",
            start: address,
            end: address,
            remap: true,
            machineOnly: true,
        });
    }
    writeUint8(address, value) {
        console.log("uart out: ", value);
    }
}
exports.Uart = Uart;
