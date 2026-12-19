import type { Logger } from "@rbxts/log";
import Log from "@rbxts/log";

export interface StatModifier {
	readonly Add?: number;
	readonly Subtract?: number;
	readonly Multiply?: number;
	readonly Divide?: number;
	readonly Cap?: number;
}

export default class Stat {
	private static readonly _logger: Logger = Log.ForContext(Stat);
	private readonly _modifiers: Map<string, StatModifier> = new Map();
	private readonly _decimals: number;

	private _baseNumber: number;
	private _calculatedNumber: number = 0;

	public constructor(baseNumber: number, decimals = 2) {
		this._baseNumber = baseNumber;
		this._decimals = decimals;
		this._calculate();
	}

	/** Get a number with all modifiers applied */
	public GetNumber(): number {
		return this._calculatedNumber;
	}

	/** Get a base number with no modifiers applied */
	public GetBaseNumber(): number {
		return this._baseNumber;
	}

	public SetBaseNumber(value: number): void {
		this._baseNumber = value;
		this._calculate();
	}

	public AddModifier(name: string, modifier: StatModifier): void {
		if (modifier.Divide === 0) throw Stat._logger.Fatal("Division by 0 is not allowed. Modifier: {Name}", name);

		this._modifiers.set(name, modifier);
		this._calculate();
	}

	public RemoveModifier(name: string): void {
		if (this._modifiers.delete(name)) this._calculate();
	}

	private _calculate(): void {
		let flat = 0,
			mult = 1,
			cap = math.huge;

		for (const [, modifier] of this._modifiers) {
			flat += (modifier.Add ?? 0) - (modifier.Subtract ?? 0);
			mult *= (modifier.Multiply ?? 1) / (modifier.Divide ?? 1);
			if (modifier.Cap !== undefined) cap = math.min(cap, modifier.Cap);
		}

		const total = this._baseNumber + flat;
		const result = total + math.abs(total) * (mult - 1);
		const factor = 10 ** this._decimals;

		this._calculatedNumber = math.round(math.min(result, cap) * factor) / factor;
	}
}
