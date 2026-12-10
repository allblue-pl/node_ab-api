export default class Result {
    static Error(message: string): Result;
    static Error_Connection(message: string): Result;
    static Parse(dataString: string, uri: string, debug?: boolean): Result;
    result: 0 | 1 | 2 | 3;
    message: string;
    data: null | Record<string, any>;
    constructor();
    isSuccess(): boolean;
    isFailure(): boolean;
    isError(): boolean;
    isError_Connection(): boolean;
}
