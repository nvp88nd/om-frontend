import { Button, Card, Space, Table, Tag, Typography, message } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { complaintViolationApi } from '@/services';
import type { Complaint } from '@/interfaces/complaint-violation.interface';
import { ComplaintStatus } from '@/interfaces/complaint-violation.interface';

const { Title, Text } = Typography;

const getStatusMeta = (status: number) => {
  if (status === ComplaintStatus.PENDING) return { color: 'orange', text: 'M?i ti?p nh?n' };
  if (status === ComplaintStatus.PROCESSED) return { color: 'green', text: '�� x? l�' };
  return { color: 'red', text: 'T? ch?i' };
};

const ComplaintResolutionPage = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchComplaints = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await complaintViolationApi.getComplaints();
      setComplaints(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? t?i danh s�ch khi?u n?i');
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
      message.success('C?p nh?t tr?ng th�i khi?u n?i th�nh c�ng');
      await fetchComplaints();
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? c?p nh?t tr?ng th�i khi?u n?i');
    }
  };

  const rows = useMemo(
    () =>
      complaints.map((complaint) => ({
        ...complaint,
        statusMeta: getStatusMeta(Number(complaint.status)),
      })),
    [complaints],
  );

  const columns = [
    {
      title: 'M� khi?u n?i',
      dataIndex: 'id',
      key: 'id',
      render: (value: string) => <Text strong>{value}</Text>,
    },
    {
      title: '�?i tu?ng',
      key: 'target',
      render: (_: unknown, record: Complaint) => (
        <div className="flex flex-col">
          <Text className="font-medium uppercase">{record.target_type}</Text>
          <Text type="secondary" className="text-xs">ID: {record.target_id}</Text>
        </div>
      ),
    },
    {
      title: 'L� do',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
    },
    {
      title: 'Tr?ng th�i',
      key: 'status',
      render: (_: unknown, record: any) => <Tag color={record.statusMeta.color}>{record.statusMeta.text}</Tag>,
    },
    {
      title: 'Ng�y g?i',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (value: string) => (value ? new Date(value).toLocaleString('vi-VN') : '-'),
    },
    {
      title: 'Thao t�c',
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
            X? l�
          </Button>
          <Button
            danger
            size="small"
            icon={<CloseCircleOutlined />}
            disabled={Number(record.status) === ComplaintStatus.REJECTED}
            onClick={() => handleUpdateStatus(record.id, ComplaintStatus.REJECTED)}
          >
            T? ch?i
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <Title level={2} className="!m-0 font-black">X? l� khi?u n?i</Title>
          <Text type="secondary">Theo d�i v� x? l� c�c tranh ch?p tr�n h? th?ng</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchComplaints} className="rounded-xl" />
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <Table
          columns={columns as any}
          dataSource={rows}
          rowKey="id"
          loading={isLoading}
          locale={{ emptyText: 'Kh�ng c� khi?u n?i n�o' }}
        />
      </Card>
    </div>
  );
};

export default ComplaintResolutionPage;

