import { Alert, Avatar, Button, Card, Col, List, Row, Space, Statistic, Table, Tag, Typography, message } from 'antd';
import {
  AlertOutlined,
  ReloadOutlined,
  ShopOutlined,
  ShoppingOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi, complaintViolationApi, productApi, shopApi } from '@/services';
import type { Shop } from '@/interfaces/shop.interface';
import type { AdminLog } from '@/interfaces/admin.interface';
import type { Complaint } from '@/interfaces/complaint-violation.interface';

const { Title, Text } = Typography;

const AdminDashboardPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [shops, setShops] = useState<Shop[]>([]);
  const [pendingProducts, setPendingProducts] = useState(0);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [logs, setLogs] = useState<AdminLog[]>([]);

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    try {
      const [shopsResp, pendingProductsResp, complaintsResp, logsResp] = await Promise.all([
        shopApi.getShops(),
        productApi.getProducts({ page: 1, limit: 1, status: 1 }),
        complaintViolationApi.getComplaints(),
        adminApi.getLogs(),
      ]);

      setShops(shopsResp ?? []);
      setPendingProducts(pendingProductsResp.total ?? 0);
      setComplaints(complaintsResp ?? []);
      setLogs(logsResp ?? []);
    } catch (error: any) {
      message.error(error.message || 'Không th? t?i d? li?u dashboard admin');
      setShops([]);
      setPendingProducts(0);
      setComplaints([]);
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const pendingShops = useMemo(
    () => shops.filter((shop) => Number(shop.status) === 0),
    [shops],
  );

  const stats = useMemo(
    () => [
      { title: 'Shop ch? duy?t', value: pendingShops.length, icon: <ShopOutlined /> },
      { title: 'S?n ph?m ch? duy?t', value: pendingProducts, icon: <ShoppingOutlined /> },
      { title: 'Khi?u n?i m?', value: complaints.filter((item) => Number(item.status) === 0).length, icon: <AlertOutlined /> },
      { title: 'T?ng shop', value: shops.length, icon: <UserOutlined /> },
    ],
    [pendingShops.length, pendingProducts, complaints, shops.length],
  );

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <Title level={2} className="!m-0 font-black text-slate-800">B?ng ?i?u khi?n h? th?ng</Title>
          <Text type="secondary">Theo dõi tr?ng thái ki?m duy?t và v?n hành c?a n?n t?ng</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchDashboard} className="rounded-xl" loading={isLoading} />
      </div>

      <Alert
        type="info"
        showIcon
        message="Dashboard này dùng d? li?u API hi?n có: shop, s?n ph?m ch? duy?t, khi?u n?i và admin logs."
      />

      <Row gutter={[24, 24]}>
        {stats.map((stat) => (
          <Col key={stat.title} xs={24} sm={12} lg={6}>
            <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
              <Statistic
                title={<span className="text-slate-500 font-medium uppercase tracking-wider text-xs">{stat.title}</span>}
                value={stat.value}
                prefix={<span className="text-slate-400 mr-2">{stat.icon}</span>}
                valueStyle={{ fontWeight: 900, color: '#1e293b' }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} xl={15}>
          <Card
            title={<span className="font-bold flex items-center gap-2"><ShopOutlined /> Gian hàng ch? phê duy?t</span>}
            className="rounded-2xl border-none shadow-sm h-full"
          >
            <Table
              dataSource={pendingShops}
              loading={isLoading}
              pagination={false}
              rowKey="id"
              locale={{ emptyText: 'Không có shop ch? duy?t' }}
              columns={[
                {
                  title: 'Tên gian hàng',
                  dataIndex: 'name',
                  key: 'name',
                  render: (value: string) => <Text strong>{value}</Text>,
                },
                {
                  title: 'Ch? s? h?u',
                  key: 'owner',
                  render: (_: unknown, record: Shop) => record.owner?.full_name || record.owner?.email || '-',
                },
                {
                  title: 'Ngày g?i',
                  key: 'created_at',
                  render: (_: unknown, record: Shop) => {
                    const created = record.created_at || record.createdAt;
                    return created ? new Date(created).toLocaleDateString('vi-VN') : '-';
                  },
                },
                {
                  title: 'Tr?ng thái',
                  key: 'status',
                  render: () => <Tag color="orange">Ch? duy?t</Tag>,
                },
              ]}
            />
          </Card>
        </Col>

        <Col xs={24} xl={9}>
          <Card
            title={<span className="font-bold flex items-center gap-2"><AlertOutlined /> Ho?t d?ng g?n dây</span>}
            className="rounded-2xl border-none shadow-sm h-full"
          >
            <List
              itemLayout="horizontal"
              loading={isLoading}
              dataSource={logs.slice(0, 8)}
              locale={{ emptyText: 'Chua có log ho?t d?ng' }}
              renderItem={(item: any) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar icon={<TeamOutlined />} className="bg-blue-100 text-blue-500" />}
                    title={<Text className="text-sm">{item.action} · {item.target_type}</Text>}
                    description={
                      <Space direction="vertical" size={0}>
                        <Text type="secondary" className="text-xs">{item.target_id || '-'}</Text>
                        <Text type="secondary" className="text-xs">
                          {item.created_at || item.createdAt
                            ? new Date(item.created_at || item.createdAt).toLocaleString('vi-VN')
                            : '-'}
                        </Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboardPage;

