import { Button, Card, Input, Space, Table, Tabs, Tag, Typography, message } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { complaintViolationApi } from '@/services';
import type { Complaint } from '@/interfaces/complaint-violation.interface';
import { ComplaintStatus } from '@/interfaces/complaint-violation.interface';

const { Title, Text } = Typography;

const getStatusMeta = (status: number) => {
  if (status === ComplaintStatus.PENDING) return { color: 'orange', text: 'Mới tiếp nhận' };
  if (status === ComplaintStatus.PROCESSED) return { color: 'green', text: 'Đã xử lý' };
  return { color: 'red', text: 'Từ chối' };
};

const ComplaintResolutionPage = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'PROCESSED' | 'REJECTED'>('PENDING');
  const [search, setSearch] = useState('');

  const fetchComplaints = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await complaintViolationApi.getComplaints();
      setComplaints(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh sách khiếu nại');
      setComplaints([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleUpdateStatus = async (id: string, status: ComplaintStatus) => {
    try {
      await complaintViolationApi.updateComplaintStatus(id, status);
      message.success('Cập nhật trạng thái khiếu nại thành công');
      await fetchComplaints();
    } catch (error: any) {
      message.error(error.message || 'Không thể cập nhật trạng thái khiếu nại');
    }
  };

  const rows = useMemo(
    () => {
      const mapped = complaints.map((complaint) => ({
        ...complaint,
        statusMeta: getStatusMeta(Number(complaint.status)),
      }));

      const byTab = mapped.filter((item) => {
        if (activeTab === 'ALL') return true;
        if (activeTab === 'PENDING') return Number(item.status) === ComplaintStatus.PENDING;
        if (activeTab === 'PROCESSED') return Number(item.status) === ComplaintStatus.PROCESSED;
        return Number(item.status) === ComplaintStatus.REJECTED;
      });

      const q = search.trim().toLowerCase();
      if (!q) return byTab;

      return byTab.filter((item) => {
        const target = `${item.target_type || ''} ${item.target_id || ''}`.toLowerCase();
        return target.includes(q) || String(item.reason || '').toLowerCase().includes(q);
      });
    },
    [complaints, activeTab, search],
  );

  const columns = [
    {
      title: 'Mã khiếu nại',
      dataIndex: 'id',
      key: 'id',
      render: (value: string) => <Text strong>{value}</Text>,
    },
    {
      title: 'Đối tượng',
      key: 'target',
      render: (_: unknown, record: Complaint) => (
        <div className="flex flex-col">
          <Text className="font-medium uppercase">{record.target_type}</Text>
          <Text type="secondary" className="text-xs">ID: {record.target_id}</Text>
        </div>
      ),
    },
    {
      title: 'Lý do',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
    },
    {
      title: 'Trạng thái',
      key: 'status',
      render: (_: unknown, record: any) => <Tag color={record.statusMeta.color}>{record.statusMeta.text}</Tag>,
    },
    {
      title: 'Ngày gửi',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (value: string) => (value ? new Date(value).toLocaleString('vi-VN') : '-'),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: unknown, record: Complaint) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<CheckCircleOutlined />}
            className="bg-green-500 border-none"
            disabled={Number(record.status) === ComplaintStatus.PROCESSED}
            onClick={() => handleUpdateStatus(record.id, ComplaintStatus.PROCESSED)}
          >
            Xử lý
          </Button>
          <Button
            danger
            size="small"
            icon={<CloseCircleOutlined />}
            disabled={Number(record.status) === ComplaintStatus.REJECTED}
            onClick={() => handleUpdateStatus(record.id, ComplaintStatus.REJECTED)}
          >
            Từ chối
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <Title level={2} className="!m-0 font-black">Xử lý khiếu nại</Title>
          <Text type="secondary">Theo dõi và xử lý các tranh chấp trên hệ thống</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchComplaints} className="rounded-xl" />
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <Tabs
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key as any)}
            items={[
              { key: 'PENDING', label: 'Moi tiep nhan' },
              { key: 'PROCESSED', label: 'Da xu ly' },
              { key: 'REJECTED', label: 'Tu choi' },
              { key: 'ALL', label: 'Tat ca' },
            ]}
          />
          <Input.Search
            allowClear
            className="w-full md:w-96"
            placeholder="Tim theo doi tuong, ma doi tuong, ly do"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <Table
          columns={columns as any}
          dataSource={rows}
          rowKey="id"
          loading={isLoading}
          locale={{ emptyText: 'Khong co khieu nai phu hop' }}
        />
      </Card>
    </div>
  );
};

export default ComplaintResolutionPage;