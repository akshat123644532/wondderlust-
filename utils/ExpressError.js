class ExpressError extends Error {
    constructor(statusCode, message) {
        super(message);   // parent Error constructor call
        this.statusCode = statusCode;
    }
}

module.exports = ExpressError;
