from app.schemas.user import (
    UserBase, UserCreate, UserUpdate, UserResponse,
    RoleBase, RoleCreate, RoleUpdate, RoleResponse,
    PermissionBase, PermissionCreate, PermissionUpdate, PermissionResponse,
    UserRoleBase, UserRoleCreate, UserRoleResponse,
)
from app.schemas.category import (
    CategoryBase, CategoryCreate, CategoryUpdate, CategoryResponse,
    CategoryClosureBase, CategoryClosureResponse,
)
from app.schemas.location import (
    LocationBase, LocationCreate, LocationUpdate, LocationResponse,
    LocationClosureBase, LocationClosureResponse,
)
from app.schemas.supplier import (
    SupplierBase, SupplierCreate, SupplierUpdate, SupplierResponse,
    ManufacturerBase, ManufacturerCreate, ManufacturerUpdate, ManufacturerResponse,
)
from app.schemas.asset import (
    AssetBase, AssetCreate, AssetUpdate, AssetResponse,
    AssetMetadataBase, AssetMetadataCreate, AssetMetadataUpdate, AssetMetadataResponse,
    ModelBase, ModelCreate, ModelUpdate, ModelResponse,
)
from app.schemas.assignment import (
    AssetAssignmentBase, AssetAssignmentCreate, AssetAssignmentUpdate, AssetAssignmentResponse,
)
from app.schemas.maintenance import (
    MaintenanceRecordBase, MaintenanceRecordCreate, MaintenanceRecordUpdate, MaintenanceRecordResponse,
)
from app.schemas.contract import (
    ContractBase, ContractCreate, ContractUpdate, ContractResponse,
    ContractAssetBase, ContractAssetCreate, ContractAssetResponse,
    LicenseBase, LicenseCreate, LicenseUpdate, LicenseResponse,
)
from app.schemas.purchase_order import (
    PurchaseOrderBase, PurchaseOrderCreate, PurchaseOrderUpdate, PurchaseOrderResponse,
    PurchaseOrderItemBase, PurchaseOrderItemCreate, PurchaseOrderItemUpdate, PurchaseOrderItemResponse,
)
from app.schemas.audit import (
    AssetHistoryBase, AssetHistoryCreate, AssetHistoryResponse,
    AuditLogBase, AuditLogCreate, AuditLogResponse,
)

__all__ = [
    "UserBase", "UserCreate", "UserUpdate", "UserResponse",
    "RoleBase", "RoleCreate", "RoleUpdate", "RoleResponse",
    "PermissionBase", "PermissionCreate", "PermissionUpdate", "PermissionResponse",
    "UserRoleBase", "UserRoleCreate", "UserRoleResponse",
    "CategoryBase", "CategoryCreate", "CategoryUpdate", "CategoryResponse",
    "CategoryClosureBase", "CategoryClosureResponse",
    "LocationBase", "LocationCreate", "LocationUpdate", "LocationResponse",
    "LocationClosureBase", "LocationClosureResponse",
    "SupplierBase", "SupplierCreate", "SupplierUpdate", "SupplierResponse",
    "ManufacturerBase", "ManufacturerCreate", "ManufacturerUpdate", "ManufacturerResponse",
    "AssetBase", "AssetCreate", "AssetUpdate", "AssetResponse",
    "AssetMetadataBase", "AssetMetadataCreate", "AssetMetadataUpdate", "AssetMetadataResponse",
    "ModelBase", "ModelCreate", "ModelUpdate", "ModelResponse",
    "AssetAssignmentBase", "AssetAssignmentCreate", "AssetAssignmentUpdate", "AssetAssignmentResponse",
    "MaintenanceRecordBase", "MaintenanceRecordCreate", "MaintenanceRecordUpdate", "MaintenanceRecordResponse",
    "ContractBase", "ContractCreate", "ContractUpdate", "ContractResponse",
    "ContractAssetBase", "ContractAssetCreate", "ContractAssetResponse",
    "LicenseBase", "LicenseCreate", "LicenseUpdate", "LicenseResponse",
    "PurchaseOrderBase", "PurchaseOrderCreate", "PurchaseOrderUpdate", "PurchaseOrderResponse",
    "PurchaseOrderItemBase", "PurchaseOrderItemCreate", "PurchaseOrderItemUpdate", "PurchaseOrderItemResponse",
    "AssetHistoryBase", "AssetHistoryCreate", "AssetHistoryResponse",
    "AuditLogBase", "AuditLogCreate", "AuditLogResponse",
]
