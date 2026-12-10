import Result from "./Result.ts";
declare class abApi_Class {
    debug: boolean;
    requestTimeout: number;
    constructor();
    json(uri: string, json: Record<string, any>, fn: (result: Result) => void, timeout?: number | null): void;
    json_Async(uri: string, json: Record<string, any>, timeout?: number | null): Promise<Result>;
    post(uri: string, fields: Record<string, any>, fn: (result: Result) => void, timeout?: number | null): void;
    setDebug(debug: boolean): void;
    upload(uri: string, json: Record<string, any>, files: {
        [fileName: string]: File;
    }, fn: (result: Result) => void, timeout?: number | null): void;
    upload_Async(uri: string, json: Record<string, any>, files: {
        [fileName: string]: File;
    }, timeout?: number | null): Promise<Result>;
}
declare const abApi: abApi_Class;
export default abApi;
