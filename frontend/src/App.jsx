import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Empty,
  Form,
  Input,
  Layout,
  Menu,
  Modal,
  Row,
  Select,
  Skeleton,
  Space,
  Spin,
  Table,
  Tag,
  Tabs,
  Typography,
  message
} from 'antd';
import {
  BankOutlined,
  DashboardOutlined,
  DeleteOutlined,
  LogoutOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
  RocketOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  TransactionOutlined,
  UserOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import api from './api/client';

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;

const paymentOptions = [
  { label: '微信支付', value: '微信支付' },
  { label: '支付宝', value: '支付宝' }
];

const navItems = [
  { key: 'overview', icon: <DashboardOutlined />, label: '概览' },
  { key: 'items', icon: <ThunderboltOutlined />, label: '充值项目' },
  { key: 'orders', icon: <TransactionOutlined />, label: '订单查询' },
  { key: 'callback', icon: <RocketOutlined />, label: '回调测试' },
  { key: 'account', icon: <BankOutlined />, label: '账户信息' }
];

function currency(value) {
  return `¥${Number(value || 0).toFixed(2)}`;
}

function formatTime(value) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-';
}

function SectionCard({ title, extra, children, className = '' }) {
  return (
    <Card className={`section-card glass-card ${className}`} title={title} extra={extra}>
      {children}
    </Card>
  );
}

function PageHeader({ title, subtitle, actions, hint }) {
  return (
    <div className="page-header glass-card">
      <div className="page-header__main">
        <Text className="page-header__eyebrow">{hint}</Text>
        <Title level={2} style={{ margin: 0 }}>
          {title}
        </Title>
        <Paragraph className="page-header__subtitle">{subtitle}</Paragraph>
      </div>
      <div className="page-header__actions">{actions}</div>
    </div>
  );
}

function App() {
  const [auth, setAuth] = useState(() => {
    const raw = localStorage.getItem('rz_auth');
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [balance, setBalance] = useState(null);
  const [profile, setProfile] = useState(null);
  const [orderFilter, setOrderFilter] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [activeSection, setActiveSection] = useState('overview');
  const [authForm] = Form.useForm();
  const [orderForm] = Form.useForm();
  const [callbackForm] = Form.useForm();

  const selectedItem = items.find((item) => item.id === selectedItemId) || items[0] || null;

  useEffect(() => {
    if (auth) {
      loadDashboard();
      return;
    }

    setActiveSection('overview');
    setSelectedItemId(null);
    setItems([]);
    setOrders([]);
    setBalance(null);
    setProfile(null);
    setOrderFilter('');
    authForm.resetFields();
    orderForm.resetFields();
    callbackForm.resetFields();
  }, [auth]);

  useEffect(() => {
    if (!selectedItemId && items.length > 0) {
      const firstItem = items[0];
      setSelectedItemId(firstItem.id);
      orderForm.setFieldsValue({
        itemId: firstItem.id,
        paymentMethod: paymentOptions[0].value
      });
    }
  }, [items, selectedItemId, orderForm]);

  async function loadDashboard() {
    setLoading(true);
    try {
      const [itemRes, orderRes, balanceRes, profileRes] = await Promise.all([
        api.get('/recharge-items'),
        api.get('/query-order'),
        api.get('/balance'),
        api.get('/me')
      ]);

      const nextItems = itemRes.data || [];
      setItems(nextItems);
      setOrders(orderRes.data || []);
      setBalance(balanceRes.data || null);
      setProfile(profileRes.data || null);

      if (nextItems.length > 0 && !selectedItemId) {
        const firstItem = nextItems[0];
        setSelectedItemId(firstItem.id);
        orderForm.setFieldsValue({
          itemId: firstItem.id,
          paymentMethod: paymentOptions[0].value
        });
      }
    } catch (error) {
      if (error?.response?.status === 401) {
        localStorage.removeItem('rz_token');
        localStorage.removeItem('rz_auth');
        setAuth(null);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAuthSubmit(values) {
    try {
      const endpoint = authMode === 'login' ? '/login' : '/register';
      const result = await api.post(endpoint, values);
      const data = result.data;
      const nextAuth = {
        token: data.token,
        userId: data.userId,
        username: data.username
      };

      localStorage.setItem('rz_token', data.token);
      localStorage.setItem('rz_auth', JSON.stringify(nextAuth));
      setAuth(nextAuth);
      message.success(result.message || '操作成功');
    } catch (error) {
      return;
    }
  }

  function handleLogout() {
    Modal.confirm({
      title: '确认退出登录',
      content: '退出后需要重新登录才能继续操作。',
      okText: '确认退出',
      cancelText: '取消',
      centered: true,
      onOk: () => {
        localStorage.removeItem('rz_token');
        localStorage.removeItem('rz_auth');
        setAuth(null);
        message.success('已退出登录');
      }
    });
  }

  async function handleCreateOrder(values) {
    try {
      const result = await api.post('/create-order', {
        itemId: values.itemId,
        paymentMethod: values.paymentMethod
      });

      message.success(result.message || '订单创建成功');
      callbackForm.setFieldsValue({
        tradeNo: result.data?.tradeNo || '',
        status: 'SUCCESS',
        paymentMethod: values.paymentMethod || paymentOptions[0].value
      });
      await loadDashboard();
    } catch (error) {
      return;
    }
  }

  async function handleCallback(values) {
    try {
      const result = await api.post('/callback', values);
      message.success(result.message || '回调处理成功');
      await loadDashboard();
    } catch (error) {
      return;
    }
  }

  function handleDeleteOrder(record) {
    Modal.confirm({
      title: '删除订单记录',
      content: `确认删除交易号为 ${record.tradeNo} 的订单吗？已成功的订单不允许删除。`,
      okText: '确认删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      centered: true,
      onOk: async () => {
        try {
          const result = await api.delete(`/orders/${record.id}`);
          message.success(result.message || '删除成功');
          await loadDashboard();
        } catch (error) {
          return;
        }
      }
    });
  }

  async function handleSearchOrders() {
    setLoading(true);
    try {
      const result = await api.get('/query-order', {
        params: orderFilter.trim() ? { tradeNo: orderFilter.trim() } : {}
      });
      setOrders(result.data || []);
    } catch (error) {
      return;
    } finally {
      setLoading(false);
    }
  }

  function renderOverview() {
    return (
      <div className="module-page">
        <PageHeader
          hint="概览"
          title="运营总览"
          subtitle="查看当前账户、订单、项目和系统状态的核心指标。左侧导航切换后，这里会切换成对应模块的独立页面结构。"
          actions={
            <Space wrap>
              <Button icon={<ReloadOutlined />} onClick={loadDashboard}>
                刷新数据
              </Button>
              <Button type="primary" onClick={() => setActiveSection('items')}>
                进入充值项目
              </Button>
            </Space>
          }
        />

        <Row gutter={[16, 16]} className="module-grid">
          <Col xs={24} lg={8}>
            <Card className="glass-card stat-card stat-card--page">
              <Space align="start">
                <div className="stat-card__icon">
                  <BankOutlined />
                </div>
                <div>
                  <Text type="secondary">账户余额</Text>
                  <Title level={2} style={{ margin: '4px 0 0' }}>
                    {balance ? currency(balance.balance) : '¥0.00'}
                  </Title>
                  <Text type="secondary">用户：{balance?.username || auth.username}</Text>
                </div>
              </Space>
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card className="glass-card stat-card stat-card--page">
              <Space align="start">
                <div className="stat-card__icon stat-card__icon--accent">
                  <TransactionOutlined />
                </div>
                <div>
                  <Text type="secondary">订单数量</Text>
                  <Title level={2} style={{ margin: '4px 0 0' }}>
                    {orders.length}
                  </Title>
                  <Text type="secondary">实时读取后端数据</Text>
                </div>
              </Space>
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card className="glass-card stat-card stat-card--page">
              <Space align="start">
                <div className="stat-card__icon stat-card__icon--warm">
                  <ThunderboltOutlined />
                </div>
                <div>
                  <Text type="secondary">充值项目</Text>
                  <Title level={2} style={{ margin: '4px 0 0' }}>
                    {items.length}
                  </Title>
                  <Text type="secondary">左侧导航切换后查看详情</Text>
                </div>
              </Space>
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} className="module-grid">
          <Col xs={24} xl={14}>
            <SectionCard
              title="本页焦点"
              extra={<Tag color="green">{selectedItem ? '已选中' : '未选择'}</Tag>}
              className="panel-card"
            >
              {selectedItem ? (
                <>
                  <Descriptions column={1} size="small" className="detail-list">
                    <Descriptions.Item label="项目名称">{selectedItem.description}</Descriptions.Item>
                    <Descriptions.Item label="充值金额">{currency(selectedItem.amount)}</Descriptions.Item>
                    <Descriptions.Item label="实付金额">{currency(selectedItem.price)}</Descriptions.Item>
                    <Descriptions.Item label="创建时间">{formatTime(selectedItem.createdAt)}</Descriptions.Item>
                  </Descriptions>
                  <Divider />
                  <Space wrap>
                    <Button type="primary" onClick={() => setActiveSection('items')}>
                      去充值项目
                    </Button>
                    <Button onClick={() => setActiveSection('orders')}>查看订单</Button>
                  </Space>
                </>
              ) : (
                <Empty description="暂无充值项目" />
              )}
            </SectionCard>
          </Col>
          <Col xs={24} xl={10}>
            <SectionCard title="快捷操作" className="panel-card">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Alert
                  type="info"
                  showIcon
                  message="侧边栏在左侧"
                  description="每次只展示一个功能版块，右侧内容会随着导航切换。"
                />
                <Button icon={<ReloadOutlined />} onClick={loadDashboard}>
                  刷新全部数据
                </Button>
                <Button icon={<PlusCircleOutlined />} type="primary" onClick={() => setActiveSection('items')}>
                  创建充值订单
                </Button>
              </Space>
            </SectionCard>
          </Col>
        </Row>
      </div>
    );
  }

  function renderItems() {
    return (
      <div className="module-page">
        <PageHeader
          hint="充值项目"
          title="项目管理"
          subtitle="左侧选择一个充值项目，右侧会同步展示该项目的创建订单操作和当前选中状态。"
          actions={
            <Space wrap>
              <Tag color="blue">{items.length} 个项目</Tag>
              <Button icon={<ReloadOutlined />} onClick={loadDashboard}>
                刷新项目
              </Button>
            </Space>
          }
        />

        <Row gutter={[16, 16]} className="module-grid">
          <Col xs={24} xl={15}>
            <SectionCard title="项目列表" className="panel-card">
              <div className="section-caption">
                <Text type="secondary">点选后将作为创建订单的默认项目</Text>
                <Tag color="green">{selectedItem ? `当前：${selectedItem.description}` : '尚未选择'}</Tag>
              </div>
              {loading && items.length === 0 ? (
                <Skeleton active paragraph={{ rows: 4 }} />
              ) : items.length === 0 ? (
                <Empty description="暂无充值项目数据" />
              ) : (
              <div className="item-grid">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`item-card ${selectedItemId === item.id ? 'item-card--selected' : ''}`}
                    onClick={() => {
                      setSelectedItemId(item.id);
                      orderForm.setFieldsValue({ itemId: item.id });
                    }}
                  >
                    <div className="item-card__header">
                      <Text className="item-card__amount">{currency(item.amount)}</Text>
                      <Tag color="gold">实付 {currency(item.price)}</Tag>
                    </div>
                    <Paragraph className="item-card__desc">{item.description}</Paragraph>
                  </button>
                ))}
              </div>
              )}
            </SectionCard>
          </Col>

          <Col xs={24} xl={9}>
            <SectionCard title="创建订单" className="panel-card">
              <div className="section-caption">
                <Text type="secondary">这里是本页面的主要操作区</Text>
                <Tag color="gold">创建后自动填入回调表单</Tag>
              </div>
            <Form
              form={orderForm}
              layout="vertical"
              size="large"
              initialValues={{ paymentMethod: paymentOptions[0].value }}
              onFinish={handleCreateOrder}
              onValuesChange={(changedValues, allValues) => {
                if (Object.prototype.hasOwnProperty.call(changedValues, 'itemId')) {
                  setSelectedItemId(allValues.itemId);
                }
              }}
            >
              <Form.Item
                label="充值项目"
                name="itemId"
                rules={[{ required: true, message: '请选择充值项目' }]}
              >
                <Select
                  options={items.map((item) => ({
                    label: `${item.description} · ${currency(item.price)}`,
                    value: item.id
                  }))}
                  placeholder="请选择充值项目"
                />
              </Form.Item>
              <Form.Item
                label="支付方式"
                name="paymentMethod"
                rules={[{ required: true, message: '请选择支付方式' }]}
              >
                <Select options={paymentOptions} />
              </Form.Item>
              <Button type="primary" htmlType="submit" icon={<PlusCircleOutlined />} block>
                创建订单
              </Button>
            </Form>

            <Divider />

            <Card className="inner-card" size="small" bordered={false}>
              <Text type="secondary">当前选中项目</Text>
              <Title level={5} style={{ marginTop: 8 }}>
                {selectedItem ? selectedItem.description : '未选择项目'}
              </Title>
              <Text type="secondary">
                {selectedItem ? `${currency(selectedItem.amount)} / ${currency(selectedItem.price)}` : '先在左侧点选一个项目'}
              </Text>
            </Card>
          </SectionCard>
          </Col>
        </Row>
      </div>
    );
  }

  function renderOrders() {
    const orderColumns = [
      {
        title: '交易号',
        dataIndex: 'tradeNo',
        ellipsis: true
      },
      {
        title: '充值金额',
        dataIndex: 'amount',
        render: (value) => currency(value)
      },
      {
        title: '实付金额',
        dataIndex: 'price',
        render: (value) => currency(value)
      },
      {
        title: '支付方式',
        dataIndex: 'paymentMethod'
      },
      {
        title: '状态',
        dataIndex: 'status',
        render: (value) => {
          const colorMap = {
            SUCCESS: 'green',
            FAILED: 'red',
            PENDING: 'gold'
          };
          const textMap = {
            SUCCESS: '成功',
            FAILED: '失败',
            PENDING: '待处理'
          };
          return <Tag color={colorMap[value]}>{textMap[value] || value}</Tag>;
        }
      },
      {
        title: '创建时间',
        dataIndex: 'createdAt',
        render: (value) => formatTime(value)
      },
      {
        title: '操作',
        render: (_, record) => (
          <Space wrap>
            <Button
              size="small"
              onClick={() =>
                callbackForm.setFieldsValue({
                  tradeNo: record.tradeNo,
                  status: 'SUCCESS',
                  paymentMethod: record.paymentMethod
                })
              }
            >
              填入回调
            </Button>
            {record.status !== 'SUCCESS' ? (
              <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDeleteOrder(record)}>
                删除
              </Button>
            ) : null}
          </Space>
        )
      }
    ];

    return (
      <div className="module-page">
        <PageHeader
          hint="订单查询"
          title="订单管理"
          subtitle="上方是筛选工具，中间是订单列表，下方留给回调填充和状态管理。页面结构更接近常见后台订单页。"
          actions={
            <Space wrap>
              <Tag color="purple">{orders.length} 条订单</Tag>
              <Button icon={<ReloadOutlined />} onClick={handleSearchOrders}>
                执行筛选
              </Button>
            </Space>
          }
        />

        <Row gutter={[16, 16]} className="module-grid">
          <Col xs={24} xl={18}>
            <SectionCard title="订单列表" className="panel-card">
              <div className="section-caption">
                <Text type="secondary">支持按交易号查询，也支持直接浏览全部订单。</Text>
                <Space.Compact className="search-bar">
                  <Input
                    value={orderFilter}
                    onChange={(e) => setOrderFilter(e.target.value)}
                    placeholder="输入交易号筛选订单"
                    allowClear
                  />
                  <Button type="primary" icon={<ReloadOutlined />} onClick={handleSearchOrders}>
                    查询
                  </Button>
                </Space.Compact>
              </div>
              <Divider />
              <Spin spinning={loading}>
                <Table
                  rowKey="id"
                  dataSource={orders}
                  pagination={false}
                  locale={{ emptyText: <Empty description="暂无订单数据" /> }}
                  columns={orderColumns}
                />
              </Spin>
            </SectionCard>
          </Col>

          <Col xs={24} xl={6}>
            <SectionCard title="状态摘要" className="panel-card">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Card className="inner-card" size="small" bordered={false}>
                  <Text type="secondary">待处理</Text>
                  <Title level={4} style={{ marginTop: 8 }}>
                    {orders.filter((order) => order.status === 'PENDING').length}
                  </Title>
                </Card>
                <Card className="inner-card" size="small" bordered={false}>
                  <Text type="secondary">成功</Text>
                  <Title level={4} style={{ marginTop: 8 }}>
                    {orders.filter((order) => order.status === 'SUCCESS').length}
                  </Title>
                </Card>
                <Card className="inner-card" size="small" bordered={false}>
                  <Text type="secondary">失败</Text>
                  <Title level={4} style={{ marginTop: 8 }}>
                    {orders.filter((order) => order.status === 'FAILED').length}
                  </Title>
                </Card>
              </Space>
            </SectionCard>
          </Col>
        </Row>
      </div>
    );
  }

  function renderCallback() {
    return (
      <div className="module-page">
        <PageHeader
          hint="回调测试"
          title="支付回调"
          subtitle="这里更像一个独立的测试工单页，左侧提交请求，右侧给出操作说明和推荐流程。"
          actions={
            <Space wrap>
              <Tag color="cyan">测试环境</Tag>
              <Button type="primary" onClick={() => setActiveSection('orders')}>
                去看订单
              </Button>
            </Space>
          }
        />

        <Row gutter={[16, 16]} className="module-grid">
          <Col xs={24} xl={12}>
            <SectionCard title="提交回调" className="panel-card">
            <Form form={callbackForm} layout="vertical" size="large" onFinish={handleCallback}>
              <Form.Item
                label="交易号"
                name="tradeNo"
                rules={[{ required: true, message: '请输入交易号' }]}
              >
                <Input placeholder="请输入交易号" />
              </Form.Item>
              <Form.Item
                label="回调状态"
                name="status"
                rules={[{ required: true, message: '请选择状态' }]}
              >
                <Select
                  options={[
                    { label: '成功', value: 'SUCCESS' },
                    { label: '失败', value: 'FAILED' },
                    { label: '待处理', value: 'PENDING' }
                  ]}
                />
              </Form.Item>
              <Form.Item label="支付方式" name="paymentMethod">
                <Select options={paymentOptions} allowClear />
              </Form.Item>
              <Form.Item label="回调内容" name="callbackPayload">
                <Input.TextArea rows={4} placeholder="可填写回调备注或原始报文" />
              </Form.Item>
              <Button type="primary" htmlType="submit" block icon={<RocketOutlined />}>
                提交回调
              </Button>
            </Form>
            </SectionCard>
          </Col>
          <Col xs={24} xl={12}>
            <SectionCard title="流程说明" className="panel-card">
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Alert
                type="success"
                showIcon
                message="这一区块只展示回调测试内容"
                description="左侧导航切换到其它版块时，这里的表单会隐藏，保持界面聚焦。"
              />
              <Card className="inner-card" size="small" bordered={false}>
                <Text type="secondary">推荐流程</Text>
                <Paragraph style={{ marginBottom: 0 }}>
                  先去“充值项目”创建订单，再回到这里填入交易号并提交回调。这样可以更直观地验证订单状态变化。
                </Paragraph>
              </Card>
            </Space>
            </SectionCard>
          </Col>
        </Row>
      </div>
    );
  }

  function renderAccount() {
    return (
      <div className="module-page">
        <PageHeader
          hint="账户信息"
          title="个人中心"
          subtitle="这一页更偏向后台里的用户中心和系统信息页，展示账户、权限感知和接口状态。"
          actions={
            <Space wrap>
              <Button icon={<ReloadOutlined />} onClick={loadDashboard}>
                刷新账户
              </Button>
              <Button danger icon={<LogoutOutlined />} onClick={handleLogout}>
                退出登录
              </Button>
            </Space>
          }
        />

        <Row gutter={[16, 16]} className="module-grid">
          <Col xs={24} xl={10}>
            <SectionCard title="账户概览" className="panel-card">
            <Descriptions column={1} size="small" className="detail-list">
              <Descriptions.Item label="用户名">{profile?.username || auth.username}</Descriptions.Item>
              <Descriptions.Item label="用户编号">{profile?.id || auth.userId}</Descriptions.Item>
              <Descriptions.Item label="账户余额">{balance ? currency(balance.balance) : '¥0.00'}</Descriptions.Item>
              <Descriptions.Item label="注册时间">{formatTime(profile?.createdAt)}</Descriptions.Item>
            </Descriptions>
            <Divider />
            <Space wrap>
              <Button icon={<ReloadOutlined />} onClick={loadDashboard}>
                刷新账户
              </Button>
              <Button danger icon={<LogoutOutlined />} onClick={handleLogout}>
                退出登录
              </Button>
            </Space>
            </SectionCard>
          </Col>
          <Col xs={24} xl={14}>
            <SectionCard title="服务状态" className="panel-card">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Alert
                type="info"
                showIcon
                message="后端接口状态正常时，这里展示的是当前登录用户信息。"
              />
              <Card className="inner-card" size="small" bordered={false}>
                <Text type="secondary">主要接口</Text>
                <Descriptions column={1} size="small" style={{ marginTop: 8 }}>
                  <Descriptions.Item label="充值项目">/api/recharge-items</Descriptions.Item>
                  <Descriptions.Item label="订单查询">/api/query-order</Descriptions.Item>
                  <Descriptions.Item label="创建订单">/api/create-order</Descriptions.Item>
                  <Descriptions.Item label="支付回调">/api/callback</Descriptions.Item>
                </Descriptions>
              </Card>
            </Space>
            </SectionCard>
          </Col>
        </Row>
      </div>
    );
  }

  function renderSection() {
    switch (activeSection) {
      case 'items':
        return renderItems();
      case 'orders':
        return renderOrders();
      case 'callback':
        return renderCallback();
      case 'account':
        return renderAccount();
      case 'overview':
      default:
        return renderOverview();
    }
  }

  if (!auth) {
    return (
      <div className="auth-page">
        <div className="auth-page__glow auth-page__glow--one" />
        <div className="auth-page__glow auth-page__glow--two" />
        <Row align="middle" justify="center" className="auth-page__inner">
          <Col xs={24} lg={10} className="auth-hero">
            <div className="brand-mark">
              <RocketOutlined />
            </div>
            <Title level={1} className="hero-title">
              数字充值 API 控制台
            </Title>
            <Paragraph className="hero-copy">
              登录后即可在左侧导航切换不同功能版块，右侧只展示当前板块内容，页面更清晰，也更适合操作。
            </Paragraph>
            <Space wrap>
              <Tag color="cyan">Spring Boot</Tag>
              <Tag color="gold">MySQL</Tag>
              <Tag color="green">React + Ant Design</Tag>
            </Space>
          </Col>

          <Col xs={24} lg={8}>
            <Card className="glass-card auth-card">
              <Tabs
                activeKey={authMode}
                onChange={setAuthMode}
                items={[
                  {
                    key: 'login',
                    label: '登录',
                    children: (
                      <Form form={authForm} layout="vertical" onFinish={handleAuthSubmit} size="large">
                        <Form.Item
                          label="用户名"
                          name="username"
                          rules={[{ required: true, message: '请输入用户名' }]}
                        >
                          <Input placeholder="请输入用户名" />
                        </Form.Item>
                        <Form.Item
                          label="密码"
                          name="password"
                          rules={[{ required: true, message: '请输入密码' }]}
                        >
                          <Input.Password placeholder="请输入密码" />
                        </Form.Item>
                        <Button type="primary" htmlType="submit" block icon={<SafetyCertificateOutlined />}>
                          进入系统
                        </Button>
                      </Form>
                    )
                  },
                  {
                    key: 'register',
                    label: '注册',
                    children: (
                      <Form form={authForm} layout="vertical" onFinish={handleAuthSubmit} size="large">
                        <Form.Item
                          label="用户名"
                          name="username"
                          rules={[{ required: true, message: '请输入用户名' }]}
                        >
                          <Input placeholder="请输入用户名" />
                        </Form.Item>
                        <Form.Item
                          label="密码"
                          name="password"
                          rules={[{ required: true, message: '请输入密码' }]}
                        >
                          <Input.Password placeholder="请输入密码" />
                        </Form.Item>
                        <Button type="primary" htmlType="submit" block icon={<PlusCircleOutlined />}>
                          立即注册
                        </Button>
                      </Form>
                    )
                  }
                ]}
              />
            </Card>
          </Col>
        </Row>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="app-shell__bg app-shell__bg--one" />
      <div className="app-shell__bg app-shell__bg--two" />

      <div className="dashboard-layout">
        <aside className="sidebar glass-card">
          <div className="sidebar__brand">
            <div className="sidebar__mark">
              <RocketOutlined />
            </div>
            <div>
              <Text className="sidebar__eyebrow">控制台</Text>
              <Title level={4} style={{ margin: 0 }}>
               数字充值 API 接口服务系统
              </Title>
            </div>
          </div>

          <Menu
            mode="inline"
            selectedKeys={[activeSection]}
            items={navItems}
            onClick={({ key }) => setActiveSection(key)}
            className="sidebar__menu"
          />

          <div className="sidebar__footer">
            <Text type="secondary">当前用户</Text>
            <Title level={5} style={{ margin: '4px 0 0' }}>
              {auth.username}
            </Title>
            <Button block icon={<LogoutOutlined />} onClick={handleLogout}>
              退出登录
            </Button>
          </div>
        </aside>

        <div className="dashboard-area">
          <Header className="topbar glass-card">
            <div>
              <Text className="topbar__eyebrow">左侧导航切换版块</Text>
              <Title level={3} style={{ margin: 0 }}>
                {navItems.find((item) => item.key === activeSection)?.label || '概览'}
              </Title>
            </div>
            <Space wrap>
              <Tag color="green">{auth.username}</Tag>
              <Button icon={<ReloadOutlined />} onClick={loadDashboard}>
                刷新数据
              </Button>
            </Space>
          </Header>

          <Content className="dashboard-content">
            <Spin spinning={loading && activeSection === 'overview'}>
              {renderSection()}
            </Spin>
          </Content>
        </div>
      </div>
    </div>
  );
}

export default App;
