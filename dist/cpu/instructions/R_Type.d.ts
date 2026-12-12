import { Instruction, InstructionType, InstructionValues, OpcodeFuncTable } from "./Instruction";
/**
R_Type instructions: operate on two source registers and write the result to a destination register

Bits	  Field	  Width	  Role
31–25  	funct7	7 bits	Distinguishes operation variants (e.g., add vs. sub)
24–20 	rs2	    5 bits	Second source register (x0–x31)
19–15	  rs1	    5 bits	First source register (x0–x31)
14–12	  funct3	3 bits	Selects the operation group/type
11–7	  rd	    5 bits	Destination register (x0–x31)
6–0 	  opcode	7 bits	Always 0b0110011 (0x33/51) for base integer R-type

assembly format: op rd, rs1, rs2

Instruction   funct7	    funct3	  Operation
add         	0b0000000	  0b000	    rd = rs1 + rs2
sub         	0b0100000	  0b000	    rd = rs1 - rs2
sll           0b0000000	  0b001	    Shift left logical (rs1 << rs2[4:0])
slt           0b0000000	  0b010	    Set less than (signed: 1 if rs1 < rs2, else 0)
sltu          0b0000000	  0b011	    Set less than unsigned (1 if rs1 < rs2, else 0)
xor           0b0000000	  0b100	    rd = rs1 ^ rs2
srl           0b0000000	  0b101	    Shift right logical (zeros shifted in)
sra           0b0100000	  0b101	    Shift right arithmetic (sign bit preserved)
or            0b0000000	  0b110	    rd = rs1 | rs2
and           0b0000000	  0b111	    rd = rs1 & rs2

mul         	0b0000001	  0b000	    rd = rs1 * rs2
mulh         	0b0000001	  0b001	    rd = (rs1 * rs2) >> 32
mulhsu        0b0000001	  0b010	    rd = (rs1 * rs2) >> 32 (signed rs1, unsigned rs2)
mulhu         0b0000001	  0b011	    rd = (rs1 * rs2) >> 32 (unsigned)
div           0b0000001	  0b100	    rd = rs1 / rs2
divu          0b0000001	  0b101	    rd = rs1 / rs2 (unsigned)
rem           0b0000001	  0b110	    rd = rs1 % rs2
remu          0b0000001	  0b111	    rd = rs1 % rs2 (unsigned)

 */
export declare class R_Type extends Instruction {
    type: InstructionType;
    constructor(options: InstructionValues);
    get rd(): number;
    set rd(value: number);
    get func3(): number;
    set func3(value: number);
    get rs1(): number;
    set rs1(value: number);
    get rs2(): number;
    set rs2(value: number);
    get func7(): number;
    set func7(value: number);
}
export declare const r_TypeOpcodeTable: OpcodeFuncTable<R_Type>;
