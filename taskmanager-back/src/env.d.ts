declare namespace NodeJS {
    export interface ProcessEnv {
        PORT: number;
        // db
        DB_HOST: string;
        DB_PORT: string;
        DB_USER: string;
        DB_PASSWORD: string;
        DB_NAME: string;
        // tokens
        ACCESS_TOKEN_SECRET: string;
        REFRESH_TOKEN_SECRET: string;
        ACCESS_TOKEN_TIME: string;
        REFRESH_TOKEN_TIME: string;
        // mail client
        MAIL_HOST: string;
        MAIL_PORT: string;
        EMAIL: string;
        EMAIL_PASS: string;
    }
}
