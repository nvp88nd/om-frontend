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
            message.error(error.message || 'Khong the tai du lieu phan quyen');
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
            const subject = permission.subject || 'general';
            if (!grouped.has(subject)) {
                grouped.set(subject, []);
            }
            grouped.get(subject)?.push(permission);
        }

        return Array.from(grouped.entries())
            .map(([subject, items]) => ({
                key: subject,
                subject,
                actions: items.sort((a, b) => a.action.localeCompare(b.action)),
            }))
            .sort((a, b) => a.subject.localeCompare(b.subject));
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
                message.success('Cap nhat role thanh cong');
            } else {
                const created = await permissionApi.createRole(values);
                setSelectedRoleId(created.id);
                message.success('Tao role thanh cong');
            }

            setIsRoleModalOpen(false);
            await fetchData();
        } catch (error: any) {
            if (Array.isArray(error?.errorFields)) return;
            message.error(error.message || 'Khong the luu role');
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
                message.success('Cap nhat permission thanh cong');
            } else {
                await permissionApi.createPermission(values);
                message.success('Tao permission thanh cong');
            }

            setIsPermissionModalOpen(false);
            await fetchData();
        } catch (error: any) {
            if (Array.isArray(error?.errorFields)) return;
            message.error(error.message || 'Khong the luu permission');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteRole = async (roleId: number) => {
        try {
            await permissionApi.deleteRole(roleId);
            message.success('Da xoa role');
            await fetchData();
        } catch (error: any) {
            message.error(error.message || 'Khong the xoa role');
        }
    };

    const handleDeletePermission = async (permissionId: number) => {
        try {
            await permissionApi.deletePermission(permissionId);
            message.success('Da xoa permission');
            await fetchData();
        } catch (error: any) {
            message.error(error.message || 'Khong the xoa permission');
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
            message.success(checked ? 'Da gan permission cho role' : 'Da thu hoi permission khoi role');
        } catch (error: any) {
            message.error(error.message || 'Khong the cap nhat phan quyen');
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
            title: 'So quyen',
            key: 'permissions',
            render: (_: unknown, record: Role) => (
                <Badge count={record.permissions?.length || 0} color="#1677ff" />
            ),
        },
        {
            title: 'Thao tac',
            key: 'actions',
            render: (_: unknown, record: Role) => (
                <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => openEditRoleModal(record)} />
                    <Popconfirm
                        title="Xoa role nay?"
                        okText="Xoa"
                        cancelText="Huy"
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
            title: 'Thao tac',
            key: 'actions',
            render: (_: unknown, record: Permission) => (
                <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => openEditPermissionModal(record)} />
                    <Popconfirm
                        title="Xoa permission nay?"
                        okText="Xoa"
                        cancelText="Huy"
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
                    <Title level={2} className="!m-0 font-black">Phan quyen theo role</Title>
                    <Text type="secondary">Quan ly role, permission va phan quyen chi tiet cho tung vai tro</Text>
                </div>
                <Button icon={<ReloadOutlined />} onClick={fetchData} loading={isLoading}>Lam moi</Button>
            </div>

            <Row gutter={[24, 24]}>
                <Col xs={24} xl={10}>
                    <Card
                        title={<span className="font-bold">Danh sach role</span>}
                        extra={<Button type="primary" size="small" icon={<PlusOutlined />} onClick={openCreateRoleModal}>Them role</Button>}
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
                            locale={{ emptyText: 'Chua co role nao' }}
                        />
                    </Card>
                </Col>

                <Col xs={24} xl={14}>
                    <Card
                        title={<span className="font-bold">Ma tran quyen chi tiet</span>}
                        className="rounded-2xl border-none shadow-sm"
                        loading={isLoading}
                    >
                        {!selectedRole ? (
                            <Empty description="Chon role de quan ly phan quyen" />
                        ) : (
                            <Space direction="vertical" size={14} className="w-full">
                                <div className="rounded-xl border border-slate-100 p-3 bg-slate-50">
                                    <Space align="baseline" wrap>
                                        <Tag color="blue">Role: {selectedRole.name}</Tag>
                                        <Text type="secondary">{selectedRole.description || 'Khong co mo ta'}</Text>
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
                title={<span className="font-bold">Danh muc permission</span>}
                extra={<Button type="primary" size="small" icon={<PlusOutlined />} onClick={openCreatePermissionModal}>Them permission</Button>}
                className="rounded-2xl border-none shadow-sm"
                loading={isLoading}
            >
                <Table
                    rowKey="id"
                    dataSource={permissions}
                    columns={permissionColumns as any}
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: 'Chua co permission nao' }}
                />
            </Card>

            <Modal
                open={isRoleModalOpen}
                onCancel={() => setIsRoleModalOpen(false)}
                onOk={submitRole}
                confirmLoading={isSubmitting}
                title={editingRole ? 'Cap nhat role' : 'Tao role moi'}
                okText={editingRole ? 'Cap nhat' : 'Tao moi'}
                cancelText="Huy"
            >
                <Form form={roleForm} layout="vertical" className="pt-3">
                    <Form.Item name="name" label="Ten role" rules={[{ required: true, message: 'Nhap ten role' }]}>
                        <Input placeholder="Vi du: SHOP_MODERATOR" />
                    </Form.Item>
                    <Form.Item name="description" label="Mo ta">
                        <Input.TextArea rows={3} placeholder="Mo ta vai tro" />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                open={isPermissionModalOpen}
                onCancel={() => setIsPermissionModalOpen(false)}
                onOk={submitPermission}
                confirmLoading={isSubmitting}
                title={editingPermission ? 'Cap nhat permission' : 'Tao permission moi'}
                okText={editingPermission ? 'Cap nhat' : 'Tao moi'}
                cancelText="Huy"
            >
                <Form form={permissionForm} layout="vertical" className="pt-3">
                    <Form.Item name="name" label="Ten permission" rules={[{ required: true, message: 'Nhap ten permission' }]}>
                        <Input placeholder="Vi du: Manage products" />
                    </Form.Item>
                    <Form.Item name="action" label="Action" rules={[{ required: true, message: 'Nhap action' }]}>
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
                    <Form.Item name="subject" label="Subject" rules={[{ required: true, message: 'Nhap subject' }]}>
                        <Input placeholder="Vi du: Product" />
                    </Form.Item>
                    <Form.Item name="description" label="Mo ta">
                        <Input.TextArea rows={3} placeholder="Mo ta permission" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default RolePermissionManagementPage;
