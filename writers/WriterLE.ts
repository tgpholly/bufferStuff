// Copyright (c) Holly Stubbs (tgpholly) - Licensed under MIT
// Check LICENSE in repository root for more information.

import IWriter from "./IWriter";
import WriterBase from "../base/WriterBase";
import Vec2 from "../base/Vec2";
import Vec3 from "../base/Vec3";

export default class WriterLE extends WriterBase implements IWriter {
	public writeShort(value:number) {
		this.reserve(2);
		this.buffer.writeInt16LE(value, this.offset);
		this.offset += 2;

		return this;
	}

	public writeUShort(value:number) {
		this.reserve(2);
		this.buffer.writeUInt16LE(value, this.offset);
		this.offset += 2;

		return this;
	}

	public writeInt(value:number) {
		this.reserve(4);
		this.buffer.writeInt32LE(value, this.offset);
		this.offset += 4;

		return this;
	}

	public writeUInt(value:number) {
		this.reserve(4);
		this.buffer.writeUInt32LE(value, this.offset);
		this.offset += 4;

		return this;
	}

	public writeLong(value:number|bigint) {
		if (typeof(value) !== "bigint") {
			value = BigInt(value);
		}

		this.reserve(8);
		this.buffer.writeBigInt64LE(value, this.offset);
		this.offset += 8;

		return this;
	}

	public writeULong(value:number|bigint) {
		if (typeof(value) !== "bigint") {
			value = BigInt(value);
		}

		this.reserve(8);
		this.buffer.writeBigUInt64LE(value, this.offset);
		this.offset += 8;

		return this;
	}

	public writeFloat(value:number) {
		this.reserve(4);
		this.buffer.writeFloatLE(value, this.offset);
		this.offset += 4;

		return this;
	}

	public writeDouble(value:number) {
		this.reserve(8);
		this.buffer.writeDoubleLE(value, this.offset);
		this.offset += 8;

		return this;
	}

	public writeUString(text:string) {
		this.writeUShort(text.length);
		this.writeStringAsBytes(text);

		return this;
	}

	public writeString(text:string) {
		this.writeShort(text.length);
		this.writeStringAsBytes(text);

		return this;
	}

	public writeUString16(text:string) {
		this.writeUShort(text.length);
		this.writeStringAsShorts(text);

		return this;
	}

	public writeString16(text:string) {
		this.writeShort(text.length);
		this.writeStringAsShorts(text);

		return this;
	}

	public writeStringAsShorts(text:string) {
		for (let i = 0; i < text.length; i++) {
			this.writeUShort(text.charCodeAt(i));
		}

		return this;
	}

	public writeVec2(vec2: Vec2) {
		this.writeFloat(vec2.x);
		this.writeFloat(vec2.y);

		return this;
	}

	public writeVec3(vec3: Vec3) {
		this.writeFloat(vec3.x);
		this.writeFloat(vec3.y);
		this.writeFloat(vec3.z);

		return this;
	}
}