import { HasImmediate, Instruction, InstructionType, InstructionValues, OpcodeFuncTable } from "./Instruction";
/**
Store values from a source register (rs2) into memory at an address calculated from a base register (rs1) plus a sign-extended 12-bit offset (imm).
 They share the major opcode 0100011 (0x23)_Type instructions: operate on two source registers and write the result to a destination register

Bits	  Field	      Width	  Role
31–25  	imm[11:5]	  7 bits	High bits of the 12-bit immediate
24–20 	rs2	        5 bits	data to store
19–15	  rs1	        5 bits	base address
14–12	  funct3	    3 bits	store width
11–7	  imm[4:0]	  5 bits	Low bits of the 12-bit immediate
6–0 	  opcode	    7 bits	Always 0b0100011 (0x23/35) for S-type

assembly format: op rs2, imm(rs1)
action: store 8, 16 or 32 bits of rs2 to M[rs1 + sext(imm)]

Instruction   funct3	  Operation
sb         	  0b000	    Store byte,
sh         	  0b001	    Store halfword
sw            0b010	    Store word
 */
export declare class S_Type extends Instruction implements HasImmediate {
    type: InstructionType;
    constructor(options: InstructionValues);
    get func3(): number;
    set func3(value: number);
    get rs1(): number;
    set rs1(value: number);
    get rs2(): number;
    set rs2(value: number);
    get imm(): number;
    get immU(): number;
    set imm(value: number);
}
export declare const s_TypeOpcodeTable: OpcodeFuncTable<S_Type>;
