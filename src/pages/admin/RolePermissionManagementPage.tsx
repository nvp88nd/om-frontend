import {
    DeleteOutlined,
    EditOutlined,
    PlusOutlined,
    ReloadOutlined,
    SafetyCertificateOutlined,
} from '@ant-design/icons';
import {
    Badge,
    Button,
    Card,
    Col,
    Empty,
    Form,
    Input,
    Modal,
    Popconfirm,
    Row,
    Select,
    Space,
    Table,
    Tag,
    Typography,
    message,
} from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Permission, Role } from '@/interfaces/permission.interface';
import { permissionApi } from '@/services';

const { Title, Text } = Typography;

type RoleFormValues = {
    name: string;
    description?: string;
};

type PermissionFormValues = {
    name: string;
    description?: string;
    action: string;
    subject: string;
};

const RolePermissionManagementPage = () => {
    const [roles, setRoles] = useState<Role[]>([]);
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [selectedRoleId, setSelectedRoleId] = useState<number | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(false);
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null);
    const [editingPermission, setEditingPermission] = useState<Permission | null>(null);

    const [roleForm] = Form.useForm<RoleFormValues>();
    const [permissionForm] = Form.useForm<PermissionFormValues>();

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [rolesResp, permissionsResp] = await Promise.all([
                permissionApi.getRoles(),
                permissionApi.getPermissions(),
            ]);

            const normalizedRoles = rolesResp ?? [];
            setRoles(normalizedRoles);
            setPermissions(permissionsResp ?? []);

            if (!selectedRoleId && normalizedRoles.length > 0) {
                setSelectedRoleId(normalizedRoles[0].id);
            }

            if (selectedRoleId) {
                const selectedStillExists = normalizedRoles.some((role) => role.id === selectedRoleId);
                if (!selectedStillExists) {
                    setSelectedRoleId(normalizedRoles[0]?.id);
                }
            }
        } catch (error: any) {
            message.error(error.message || 'Không thể tải dữ liệu phân quyền');
            setRoles([]);
            setPermissions([]);
        } finally {
            setIsLoading(false);
        }
    }, [selectedRoleId]);

    const reloadSelectedRole = useCallback(async () => {
        if (!selectedRoleId) return;
        try {
            const detail = await permissionApi.getRoleById(selectedRoleId);
            setRoles((prev) => prev.map((role) => (role.id === detail.id ? detail : role)));
        } catch {
            // ignore and keep old snapshot
        }
    }, [selectedRoleId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const selectedRole = useMemo(
        () => roles.find((role) => role.id === selectedRoleId),
        [roles, selectedRoleId],
    );

    const selectedPermissionIds = useMemo(
        () => new Set((selectedRole?.permissions || []).map((permission) => permission.id)),
        [selectedRole],
    );

    const groupedPermissions = useMemo(() => {
        const grouped = new Map<string, Permission[]>();

        for (const permission of permissions) {
            if (!permission) continue;

            const subject = String(permission.subject || 'general').trim() || 'general';
            if (!grouped.has(subject)) {
                grouped.set(subject, []);
            }
            grouped.get(subject)?.push(permission);
        }

        return Array.from(grouped.entries())
            .map(([subject, items]) => ({
                key: subject,
                subject,
                actions: [...items].sort((a, b) => String(a?.action || '').localeCompare(String(b?.action || ''))),
            }))
            .sort((a, b) => String(a?.subject || '').localeCompare(String(b?.subject || '')));
    }, [permissions]);

    const openCreateRoleModal = () => {
        setEditingRole(null);
        roleForm.resetFields();
        setIsRoleModalOpen(true);
    };

    const openEditRoleModal = (role: Role) => {
        setEditingRole(role);
        roleForm.setFieldsValue({
            name: role.name,
            description: role.description,
        });
        setIsRoleModalOpen(true);
    };

    const openCreatePermissionModal = () => {
        setEditingPermission(null);
        permissionForm.resetFields();
        setIsPermissionModalOpen(true);
    };

    const openEditPermissionModal = (permission: Permission) => {
        setEditingPermission(permission);
        permissionForm.setFieldsValue({
            name: permission.name,
            description: permission.description,
            action: permission.action,
            subject: permission.subject,
        });
        setIsPermissionModalOpen(true);
    };

    const submitRole = async () => {
        try {
            const values = await roleForm.validateFields();
            setIsSubmitting(true);

            if (editingRole) {
                await permissionApi.updateRole(editingRole.id, values);
                message.success('Cập nhật role thành công');
            } else {
                const created = await permissionApi.createRole(values);
                setSelectedRoleId(created.id);
                message.success('Tạo role thành công');
            }

            setIsRoleModalOpen(false);
            await fetchData();
        } catch (error: any) {
            if (Array.isArray(error?.errorFields)) return;
            message.error(error.message || 'Không thể lưu role');
        } finally {
            setIsSubmitting(false);
        }
    };

    const submitPermission = async () => {
        try {
            const values = await permissionForm.validateFields();
            setIsSubmitting(true);

            if (editingPermission) {
                await permissionApi.updatePermission(editingPermission.id, values);
                message.success('Cập nhật permission thành công');
            } else {
                await permissionApi.createPermission(values);
                message.success('Tạo permission thành công');
            }

            setIsPermissionModalOpen(false);
            await fetchData();
        } catch (error: any) {
            if (Array.isArray(error?.errorFields)) return;
            message.error(error.message || 'Không thể lưu permission');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteRole = async (roleId: number) => {
        try {
            await permissionApi.deleteRole(roleId);
            message.success('Đã xóa role');
            await fetchData();
        } catch (error: any) {
            message.error(error.message || 'Không thể xóa role');
        }
    };

    const handleDeletePermission = async (permissionId: number) => {
        try {
            await permissionApi.deletePermission(permissionId);
            message.success('Đã xóa permission');
            await fetchData();
        } catch (error: any) {
            message.error(error.message || 'Không thể xóa permission');
        }
    };

    const handleTogglePermission = async (permissionId: number, checked: boolean) => {
        if (!selectedRoleId) return;

        try {
            if (checked) {
                await permissionApi.assignPermission({ roleId: selectedRoleId, permissionId });
            } else {
                await permissionApi.revokePermission(selectedRoleId, permissionId);
            }
            await reloadSelectedRole();
            message.success(checked ? 'Đã gán permission cho role' : 'Đã thu hồi permission khỏi role');
        } catch (error: any) {
            message.error(error.message || 'Không thể cập nhật phân quyền');
        }
    };

    const roleColumns = [
        {
            title: 'Role',
            key: 'role',
            render: (_: unknown, record: Role) => (
                <Space direction="vertical" size={0}>
                    <Text strong>{record.name}</Text>
                    <Text type="secondary" className="text-xs">ID: {record.id}</Text>
                </Space>
            ),
        },
        {
            title: 'Số quyền',
            key: 'permissions',
            render: (_: unknown, record: Role) => (
                <Badge count={record.permissions?.length || 0} color="#1677ff" />
            ),
        },
        {
            title: 'Thao tác',
            key: 'actions',
            render: (_: unknown, record: Role) => (
                <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => openEditRoleModal(record)} />
                    <Popconfirm
                        title="Xóa role này?"
                        okText="Xóa"
                        cancelText="Hủy"
                        onConfirm={() => handleDeleteRole(record.id)}
                    >
                        <Button size="small" icon={<DeleteOutlined />} danger />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const permissionColumns = [
        {
            title: 'Permission',
            key: 'permission',
            render: (_: unknown, record: Permission) => (
                <Space direction="vertical" size={0}>
                    <Text strong>{record.name}</Text>
                    <Text type="secondary" className="text-xs">{record.description || '-'}</Text>
                </Space>
            ),
        },
        {
            title: 'Action',
            dataIndex: 'action',
            key: 'action',
            render: (value: string) => <Tag color="blue">{value}</Tag>,
        },
        {
            title: 'Subject',
            dataIndex: 'subject',
            key: 'subject',
            render: (value: string) => <Tag color="purple">{value}</Tag>,
        },
        {
            title: 'Thao tác',
            key: 'actions',
            render: (_: unknown, record: Permission) => (
                <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => openEditPermissionModal(record)} />
                    <Popconfirm
                        title="Xóa permission này?"
                        okText="Xóa"
                        cancelText="Hủy"
                        onConfirm={() => handleDeletePermission(record.id)}
                    >
                        <Button size="small" icon={<DeleteOutlined />} danger />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-end justify-between gap-3">
                <div>
                    <Title level={2} className="!m-0 font-black">Phân quyền theo role</Title>
                    <Text type="secondary">Quản lý role, permission và phân quyền chi tiết cho từng vai trò</Text>
                </div>
                <Button icon={<ReloadOutlined />} onClick={fetchData} loading={isLoading}>Làm mới</Button>
            </div>

            <Row gutter={[24, 24]}>
                <Col xs={24} xl={10}>
                    <Card
                        title={<span className="font-bold">Danh sách role</span>}
                        extra={<Button type="primary" size="small" icon={<PlusOutlined />} onClick={openCreateRoleModal}>Thêm role</Button>}
                        className="rounded-2xl border-none shadow-sm"
                        loading={isLoading}
                    >
                        <Table
                            rowKey="id"
                            dataSource={roles}
                            columns={roleColumns as any}
                            pagination={false}
                            size="small"
                            rowClassName={(record: Role) => (record.id === selectedRoleId ? 'bg-blue-50' : '')}
                            onRow={(record: Role) => ({
                                onClick: () => setSelectedRoleId(record.id),
                                className: 'cursor-pointer',
                            })}
                            locale={{ emptyText: 'Chưa có role nào' }}
                        />
                    </Card>
                </Col>

                <Col xs={24} xl={14}>
                    <Card
                        title={<span className="font-bold">Ma trận quyền chi tiết</span>}
                        className="rounded-2xl border-none shadow-sm"
                        loading={isLoading}
                    >
                        {!selectedRole ? (
                            <Empty description="Chọn role để quản lý phân quyền" />
                        ) : (
                            <Space direction="vertical" size={14} className="w-full">
                                <div className="rounded-xl border border-slate-100 p-3 bg-slate-50">
                                    <Space align="baseline" wrap>
                                        <Tag color="blue">Role: {selectedRole.name}</Tag>
                                        <Text type="secondary">{selectedRole.description || 'Không có mô tả'}</Text>
                                    </Space>
                                </div>

                                {groupedPermissions.map((group) => (
                                    <Card key={group.key} size="small" className="rounded-xl border border-slate-100">
                                        <div className="mb-2 flex items-center gap-2">
                                            <SafetyCertificateOutlined className="text-primary" />
                                            <Text strong>{group.subject}</Text>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {group.actions.map((permission) => {
                                                const checked = selectedPermissionIds.has(permission.id);
                                                return (
                                                    <Tag.CheckableTag
                                                        key={permission.id}
                                                        checked={checked}
                                                        onChange={(next) => handleTogglePermission(permission.id, next)}
                                                    >
                                                        {permission.action}
                                                    </Tag.CheckableTag>
                                                );
                                            })}
                                        </div>
                                    </Card>
                                ))}
                            </Space>
                        )}
                    </Card>
                </Col>
            </Row>

            <Card
                title={<span className="font-bold">Danh mục permission</span>}
                extra={<Button type="primary" size="small" icon={<PlusOutlined />} onClick={openCreatePermissionModal}>Thêm permission</Button>}
                className="rounded-2xl border-none shadow-sm"
                loading={isLoading}
            >
                <Table
                    rowKey="id"
                    dataSource={permissions}
                    columns={permissionColumns as any}
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: 'Chưa có permission nào' }}
                />
            </Card>

            <Modal
                open={isRoleModalOpen}
                onCancel={() => setIsRoleModalOpen(false)}
                onOk={submitRole}
                confirmLoading={isSubmitting}
                title={editingRole ? 'Cập nhật role' : 'Tạo role mới'}
                okText={editingRole ? 'Cập nhật' : 'Tạo mới'}
                cancelText="Hủy"
            >
                <Form form={roleForm} layout="vertical" className="pt-3">
                    <Form.Item name="name" label="Tên role" rules={[{ required: true, message: 'Nhập tên role' }]}>
                        <Input placeholder="Ví dụ: SHOP_MODERATOR" />
                    </Form.Item>
                    <Form.Item name="description" label="Mô tả">
                        <Input.TextArea rows={3} placeholder="Mô tả vai trò" />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                open={isPermissionModalOpen}
                onCancel={() => setIsPermissionModalOpen(false)}
                onOk={submitPermission}
                confirmLoading={isSubmitting}
                title={editingPermission ? 'Cập nhật permission' : 'Tạo permission mới'}
                okText={editingPermission ? 'Cập nhật' : 'Tạo mới'}
                cancelText="Hủy"
            >
                <Form form={permissionForm} layout="vertical" className="pt-3">
                    <Form.Item name="name" label="Tên permission" rules={[{ required: true, message: 'Nhập tên permission' }]}>
                        <Input placeholder="Ví dụ: Manage products" />
                    </Form.Item>
                    <Form.Item name="action" label="Action" rules={[{ required: true, message: 'Nhập action' }]}>
                        <Select
                            showSearch
                            options={[
                                { value: 'read', label: 'read' },
                                { value: 'create', label: 'create' },
                                { value: 'update', label: 'update' },
                                { value: 'delete', label: 'delete' },
                                { value: 'manage', label: 'manage' },
                            ]}
                        />
                    </Form.Item>
                    <Form.Item name="subject" label="Subject" rules={[{ required: true, message: 'Nhập subject' }]}>
                        <Input placeholder="Ví dụ: Product" />
                    </Form.Item>
                    <Form.Item name="description" label="Mô tả">
                        <Input.TextArea rows={3} placeholder="Mô tả permission" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default RolePermissionManagementPage;
