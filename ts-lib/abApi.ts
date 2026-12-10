import http from "node:http";
import https from "node:https";
import FormData from "form-data";

import Result from "./Result.ts";

class abApi_Class {
    debug: boolean;
    requestTimeout: number;

    constructor() {
        this.debug = false;
        this.requestTimeout = 30000;
    }

    json(uri: string, json: Record<string, any>, fn: (result: Result) => void, 
            timeout: number|null = null): void {
        let json_string = JSON.stringify(json);
        if (json_string === null)
            throw new Error('Cannot parse json.');

        this.post(uri, { json: json_string }, fn, timeout);
    }

    async json_Async(uri: string, json: Record<string, any>, 
            timeout: number|null = null): Promise<Result> {
        return new Promise((resolve, reject) => {
            this.json(uri, json, (result) => {
                resolve(result);
            }, timeout);
        });
    }

    post(uri: string, fields: Record<string, any>, fn: (result: Result) => void, 
            timeout: number|null = null): void {
        timeout = timeout === null ? this.requestTimeout : timeout;

        let formData = new FormData();
        for (let fieldName in fields)
            formData.append(fieldName, fields[fieldName]);

        let requestModule = null;
        let hostname = null;
        let path = null;

        let uriPartial = uri;
        let uriOffset = null;
        if (uri.indexOf('https://') === 0) {
            requestModule = https;
            uriOffset = 8;
        } else if (uri.indexOf('http://') === 0) {
            requestModule = http;
            uriOffset = 7;
        } else
            throw new Error('Unknwon protocol: ' + uri);

        uriPartial = uriPartial.substring(uriOffset);
        if (uriPartial.indexOf('/') === -1)
            hostname = uriPartial;
        else 
            hostname = uriPartial.substring(0, uriPartial.indexOf('/'));

        path = uriPartial.substring(hostname.length);

        let request = requestModule.request({
            hostname: hostname,
            port: requestModule === https ? 443 : 80,
            path: path,
            method: 'POST',
            headers: formData.getHeaders(),
            rejectUnauthorized: false,
        });

        formData.pipe(request);

        request.on('error', (err) => {
            let result = Result.Error('Http request error: ' + err);
            fn(result);
        });

        request.on('response', (response) => {
            if (response.statusCode! >= 200 && response.statusCode! < 400) {
                response.on('data', (data) => {
                    let result = Result.Parse(data.toString(), uri, this.debug);

                    if (this.debug)
                        console.log('webABApi', uri, fields, result);

                    fn(result);
                });
            } else {
                if (response.statusCode === 408)
                    fn(Result.Error_Connection("Http Error 408"));
                else {
                    let result = Result.Error('Http request error.');
                    if (result.data === null)
                        result.data = {};
                    result.data.request = request;
                    
                    fn(result);
                }
            }
        });

        // let request = new XMLHttpRequest();

        // request.open('POST', uri, true);
        // request.onerror = (evt) => {
        //     let result = Result.Error('Http request error.');
        //     fn(result);
        // };
        // request.onload = () => {
        //     if (request.status >= 200 && request.status < 400) {
        //         let result = Result.Parse(request.responseText, uri, this.debug);

        //         if (this.debug)
        //             console.log('webABApi', uri, fields, result);

        //         fn(result);
        //     } else {
        //         if (status === 408)
        //             fn(Result.ConnectionError());
        //         else {
        //             let result = Result.Error('Http request error.');
        //             result.data.request = request;
                    
        //             fn(result);
        //         }
        //     }
        // };
        // request.send(formData);
    }

    setDebug(debug: boolean): void {
        this.debug = debug;
    }

    upload(uri: string, json: Record<string, any>, files: {[fileName: string]: File}, 
            fn: (result: Result) => void, timeout: number|null = null): void {
        let fields: {[fieldName: string]: string|File} = {};
        for (let fileName in files) {
            if (files[fileName] === null) {
                json[fileName] = null;
            } else {
                fields[fileName] = files[fileName];
            }
        }

        let json_string = JSON.stringify(json);
        if (json_string === null)
            throw new Error('Cannot parse json.');
        fields.json = json_string;

        this.post(uri, fields, fn, timeout);
    }

    async upload_Async(uri: string, json: Record<string, any>, 
            files: {[fileName: string]: File}, timeout: number|null = null): 
            Promise<Result> {
        return new Promise((resolve, reject) => {
            this.upload(uri, json, files, (result) => {
                resolve(result);
            }, timeout);
        });
    }

}
const abApi = new abApi_Class();
export default abApi;