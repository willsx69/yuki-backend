import { CategoriesService } from "./categories.service.js";
import { CreateCategoryDto } from "./dto/create-category.dto.js";
import { UpdateCategoryDto } from "./dto/update-category.dto.js";
export declare class CategoriesController {
    private svc;
    constructor(svc: CategoriesService);
    list(req: any, type?: string, includeInactive?: string): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        label: string;
        type: import("@prisma/client").$Enums.TransactionType;
        icon: string | null;
        color: string | null;
        isActive: boolean;
        isCustom: boolean;
    }[]>;
    create(req: any, dto: CreateCategoryDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        label: string;
        type: import("@prisma/client").$Enums.TransactionType;
        icon: string | null;
        color: string | null;
        isActive: boolean;
        isCustom: boolean;
    }>;
    get(req: any, id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        label: string;
        type: import("@prisma/client").$Enums.TransactionType;
        icon: string | null;
        color: string | null;
        isActive: boolean;
        isCustom: boolean;
    }>;
    update(req: any, id: string, dto: UpdateCategoryDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        label: string;
        type: import("@prisma/client").$Enums.TransactionType;
        icon: string | null;
        color: string | null;
        isActive: boolean;
        isCustom: boolean;
    }>;
    archive(req: any, id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        label: string;
        type: import("@prisma/client").$Enums.TransactionType;
        icon: string | null;
        color: string | null;
        isActive: boolean;
        isCustom: boolean;
    }>;
}
