import { HasImmediate, Instruction, InstructionType, InstructionValues, OpcodeFuncTable } from "./Instruction";
/**
 Operate on a source register or memory and a 12bit sign extended immediate into a destination register

Bits	  Field	  Width	  Role
31–20  	imm   	12 bits	signed constant or byte offset (range -2048 to 2047)
19–15	  rs1	    5 bits	source register (x0–x31)
14–12	  funct3	3 bits	Selects the operation group
11–7	  rd	    5 bits	Destination register (x0–x31)
6–0 	  opcode	7 bits	0b0010011 (0x13/19) for arithmetic/logic/shift I-type
                        0b0000011 (0x03/03) for load I-type
                        0b1100111 (0x67) for jalr I-type
                        0b1110011 (0x73) for system I-type

assembly format: op rd, rs1, imm

instruction     funct3     Operation
addi            0b000      rd = rs1 + imm
slti            0b010      rd = (rs1 < imm) ? 1 : 0
sltiu           0b011      rd = (rs1 < imm) ? 1 : 0 (unsigned)
xori            0b100      rd = rs1 ^ imm
ori             0b110      rd = rs1 | imm
andi            0b111      rd = rs1 & imm
slli            0b001      rd = rs1 << shamt
srli            0b101      rd = rs1 >> shamt (logical)
srai            0b101      rd = rs1 >> shamt (arithmetic)

instruction     funct3     Operation
lb              0b000      rd = sign_extend(M[x[rs1] + imm][7:0])
lh              0b001      rd = sign_extend(M[x[rs1] + imm][15:0])
lw              0b010      rd = M[x[rs1] + imm][31:0]
lbu             0b100      rd = zero_extend(M[x[rs1] + imm][7:0])
lhu             0b101      rd = zero_extend(M[x[rs1] + imm][15:0])

instruction     funct3     Operation
jalr            0b000      rd = pc + 4; pc = (rs1 + imm) & ~1
ebreak          0b000      Trigger a breakpoint exception
ecall           0b000      Environment call from M-mode

 */
export declare class I_Type extends Instruction implements HasImmediate {
    type: InstructionType;
    constructor(options: InstructionValues);
    get rd(): number;
    set rd(value: number);
    get func3(): number;
    set func3(value: number);
    get rs1(): number;
    set rs1(value: number);
    get func7(): number;
    set func7(value: number);
    get shamt(): number;
    set shamt(value: number);
    get imm(): number;
    get immU(): number;
    get func12(): number;
    set imm(value: number);
}
export declare const i_TypeOpcodeTable: OpcodeFuncTable<I_Type>;
