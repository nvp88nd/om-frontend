import { Button, Card, Input, Modal, Space, Table, Tag, Typography, message } from 'antd';
import { DeleteOutlined, PlusOutlined, ReloadOutlined, SearchOutlined, WarningOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { contentSystemApi } from '@/services';
import type { BannedKeyword } from '@/interfaces/content-system.interface';

const { Title, Text } = Typography;

const ForbiddenKeywordsPage = () => {
  const [keywords, setKeywords] = useState<BannedKeyword[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [keywordInput, setKeywordInput] = useState('');
  const [search, setSearch] = useState('');

  const fetchKeywords = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await contentSystemApi.getKeywords();
      setKeywords(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh sách từ khóa');
      setKeywords([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKeywords();
  }, [fetchKeywords]);

  const handleCreateKeyword = async () => {
    const input = keywordInput.trim();
    if (!input) {
      message.warning('Vui lòng nhập từ khóa');
      return;
    }

    const values = input
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    if (values.length === 0) {
      message.warning('Vui lòng nhập ít nhất 1 từ khóa');
      return;
    }

    const existing = new Set(keywords.map((item) => item.keyword.toLowerCase()));
    const newValues = values.filter((item) => !existing.has(item));

    if (newValues.length === 0) {
      message.warning('Tất cả từ khóa đã tồn tại');
      return;
    }

    try {
      await Promise.all(newValues.map((value) => contentSystemApi.createKeyword({ keyword: value })));
      message.success(`Đã thêm ${newValues.length} từ khóa cấm`);
      setKeywordInput('');
      setIsModalOpen(false);
      await fetchKeywords();
    } catch (error: any) {
      message.error(error.message || 'Không thể thêm từ khóa');
    }
  };

  const handleDeleteKeyword = async (keyword: string) => {
    try {
      await contentSystemApi.deleteKeyword(keyword);
      message.success('Đã xóa từ khóa');
      await fetchKeywords();
    } catch (error: any) {
      message.error(error.message || 'Không thể xóa từ khóa');
    }
  };

  const rows = useMemo(() => {
    return keywords
      .filter((item) => item.keyword.toLowerCase().includes(search.trim().toLowerCase()))
      .map((item) => ({
        key: item.keyword,
        keyword: item.keyword,
      }));
  }, [keywords, search]);

  const columns = [
    {
      title: 'Từ khóa',
      dataIndex: 'keyword',
      key: 'keyword',
      render: (value: string) => (
        <Text strong className="text-red-500">
          <WarningOutlined /> {value}
        </Text>
      ),
    },
    {
      title: 'Mức độ',
      key: 'severity',
      render: () => <Tag color="error">Cấm tuyệt đối</Tag>,
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: unknown, record: { keyword: string }) => (
        <Button
          danger
          icon={<DeleteOutlined />}
          type="text"
          onClick={() => handleDeleteKeyword(record.keyword)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-3">
        <div>
          <Title level={2} className="!m-0 font-black">Từ khóa bị cấm</Title>
          <Text type="secondary">Quản lý danh sách từ khóa hệ thống tự động chặn</Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchKeywords} className="rounded-xl" />
          <Button type="primary" icon={<PlusOutlined />} className="rounded-xl" onClick={() => setIsModalOpen(true)}>
            Thêm từ khóa
          </Button>
        </Space>
      </div>

      <Card className="rounded-2xl border-none shadow-sm overflow-hidden">
        <div className="mb-4 flex gap-4">
          <Input
            placeholder="Tìm kiếm từ khóa..."
            prefix={<SearchOutlined />}
            className="max-w-xs rounded-lg"
            allowClear
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Table
          dataSource={rows}
          columns={columns as any}
          loading={isLoading}
          locale={{ emptyText: 'Chưa có từ khóa cấm nào' }}
        />
      </Card>

      <Modal
        title="Thêm từ khóa cấm"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleCreateKeyword}
        okText="Thêm"
        cancelText="Hủy"
      >
        <Input.TextArea
          rows={4}
          placeholder="Ví dụ: hàng giả, lừa đảo, cam kết lợi nhuận\nCó thể nhập nhiều từ khóa, tách bằng dấu phẩy"
          value={keywordInput}
          onChange={(event) => setKeywordInput(event.target.value)}
        />
      </Modal>
    </div>
  );
};

export default ForbiddenKeywordsPage;
