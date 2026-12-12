"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const assembler_1 = require("../Assembler/assembler");
describe("Testing assembleLine function:", () => {
    test("Input: addi, x17, x0, 93", () => {
        expect(assembler_1.Assembler.assembleLine("addi, x17, x0, 93")).toHaveProperty("bits", 0x05d00893);
    });
    test("Input: add fp, a2, t4", () => {
        expect(assembler_1.Assembler.assembleLine("add fp, a2, t4")).toHaveProperty("bits", 0x01d60433);
    });
    test("Input: beq tp, ra, 0xC", () => {
        expect(assembler_1.Assembler.assembleLine("beq tp, ra, 0xC")).toHaveProperty("bits", 0x00120663);
    });
    test("Input: jal s5, 0xF7B4", () => {
        expect(assembler_1.Assembler.assembleLine("jal s5, 0xF7B4")).toHaveProperty("bits", 0x7b40faef);
    });
    test("Input auipc a3, 0xABCD000", () => {
        expect(assembler_1.Assembler.assembleLine("auipc a3, 0xABCD000")).toHaveProperty("bits", 0x0abcd697);
    });
    test("Input: sh t2, 0x35C(a0)", () => {
        expect(assembler_1.Assembler.assembleLine("sh t2, 0x35C(a0)")).toHaveProperty("bits", 0x34751e23);
    });
    test("Input: srai x5, x2, 5", () => {
        expect(assembler_1.Assembler.assembleLine("srai x5, x2, 5")).toHaveProperty("bits", 0x40515293);
    });
    test("Input: jalr ra, 1089(a7)", () => {
        expect(assembler_1.Assembler.assembleLine("jalr ra, 1089(a7)")).toHaveProperty("bits", 0x441880e7);
    });
    test("Input: ecall", () => {
        expect(assembler_1.Assembler.assembleLine("ecall")).toHaveProperty("bits", 0x00000073);
    });
});
