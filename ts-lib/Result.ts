7
export default class Result {
    static Error(message: string): Result {
        let result = new Result();
        result.result = 2;
        result.message = message;
        result.data = {};

        return result;
    }

    static Error_Connection(message: string): Result {
        let result = new Result();
        result.result = 3;
        result.message = message;
        result.data = {};

        return result;
    }

    static Parse(dataString: string, uri: string, debug: boolean = false): Result
    {
        let data = null;
        try {
            data = JSON.parse(dataString);
        } catch (err) {

        }

        if (data === null) {
            let result = Result.Error(
                    'Cannot parse json data from: ' + uri);
            if (result.data === null)
                result.data = {};
            result.data.data = dataString;

            if (debug)
                console.error(dataString);

            return result;
        }

        let result = new Result();

        if (!('result' in data)) {
            result.result = 2;
            result.message = 'No result info in json data.';
        } else {
            result.result = data.result;
            if ('message' in data)
                result.message = data.message;
            result.data = data;
        }

        return result;
    }


    result: 0|1|2|3;
    message: string;
    data: null|Record<string, any>;

    constructor() {
        this.result = 3;
        this.message = '';
        this.data = null;
    }

    isSuccess(): boolean {
        return this.result === 0;
    }

    isFailure(): boolean {
        return this.result === 1;
    }

    isError(): boolean {
        return this.result === 2;
    }

    isError_Connection(): boolean {
        return this.result === 3;
    }
};