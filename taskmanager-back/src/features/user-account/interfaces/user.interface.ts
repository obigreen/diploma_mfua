import {RoleType} from "../domain/role";

export interface User {
    userId: number;
    username: string;
    role: RoleType;
}
