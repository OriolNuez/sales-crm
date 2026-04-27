import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Assignment as AssignmentIcon,
  Business as BusinessIcon,
  TrendingUp as TrendingUpIcon,
  AttachMoney as AttachMoneyIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import todoService from '../services/todoService';
import accountService from '../services/accountService';
import opportunityService from '../services/opportunityService';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    todos: null,
    accounts: null,
    opportunities: null,
  });

  useEffect(() => {
    fetchAllStats();
  }, []);

  const fetchAllStats = async () => {
    try {
      setLoading(true);
      const [todoStats, accountStats, oppStats] = await Promise.all([
        todoService.getStats().catch(() => ({ total: 0, completed: 0, in_progress: 0 })),
        accountService.getStats().catch(() => ({ total: 0, active: 0 })),
        opportunityService.getStats().catch(() => ({ 
          total: 0, 
          totalValue: 0, 
          won: 0, 
          wonValue: 0,
          pipeline: []
        })),
      ]);

      setStats({
        todos: todoStats,
        accounts: accountStats,
        opportunities: oppStats,
      });
      setError('');
    } catch (err) {
      setError('Failed to load dashboard statistics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, subtitle, icon: Icon, color }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div" sx={{ mb: 1 }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="textSecondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              backgroundColor: `${color}.light`,
              borderRadius: 2,
              p: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon sx={{ color: `${color}.main`, fontSize: 32 }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Welcome back, {user?.first_name || 'User'}!
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Here's what's happening with your sales today.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Main Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total TODOs"
            value={stats.todos?.total || 0}
            subtitle={`${stats.todos?.completed || 0} completed`}
            icon={AssignmentIcon}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Accounts"
            value={stats.accounts?.active || 0}
            subtitle={`${stats.accounts?.total || 0} total accounts`}
            icon={BusinessIcon}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Opportunities"
            value={stats.opportunities?.total || 0}
            subtitle={`${stats.opportunities?.won || 0} won`}
            icon={TrendingUpIcon}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pipeline Value"
            value={`$${(stats.opportunities?.totalValue || 0).toLocaleString()}`}
            subtitle={`$${(stats.opportunities?.wonValue || 0).toLocaleString()} won`}
            icon={AttachMoneyIcon}
            color="error"
          />
        </Grid>
      </Grid>

      {/* TODO Progress */}
      {stats.todos && stats.todos.total > 0 && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                TODO Progress
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2">Completed</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {stats.todos.completed} / {stats.todos.total}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: '100%',
                    height: 8,
                    backgroundColor: 'grey.200',
                    borderRadius: 1,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      width: `${(stats.todos.completed / stats.todos.total) * 100}%`,
                      height: '100%',
                      backgroundColor: 'success.main',
                    }}
                  />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    In Progress: {stats.todos.in_progress || 0}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Not Started: {stats.todos.not_started || 0}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>

          {/* Pipeline Stages */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Pipeline by Stage
              </Typography>
              <Box sx={{ mt: 2 }}>
                {stats.opportunities?.pipeline && stats.opportunities.pipeline.length > 0 ? (
                  stats.opportunities.pipeline.map((stage) => (
                    <Box key={stage.stage} sx={{ mb: 2 }}>
                      <Box display="flex" justifyContent="space-between" mb={0.5}>
                        <Typography variant="body2">{stage.stage}</Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {stage.count} (${(stage.value || 0).toLocaleString()})
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          width: '100%',
                          height: 6,
                          backgroundColor: 'grey.200',
                          borderRadius: 1,
                          overflow: 'hidden',
                        }}
                      >
                        <Box
                          sx={{
                            width: `${(stage.count / (stats.opportunities?.total || 1)) * 100}%`,
                            height: '100%',
                            backgroundColor: 'primary.main',
                          }}
                        />
                      </Box>
                    </Box>
                  ))
                ) : (
                  <Typography variant="body2" color="textSecondary">
                    No opportunities in pipeline yet
                  </Typography>
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Quick Actions */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Quick Actions
        </Typography>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card
              sx={{
                cursor: 'pointer',
                '&:hover': { boxShadow: 3 },
                transition: 'box-shadow 0.3s',
              }}
              onClick={() => (window.location.href = '/todos')}
            >
              <CardContent>
                <Box display="flex" alignItems="center">
                  <AssignmentIcon sx={{ mr: 2, color: 'primary.main' }} />
                  <Typography variant="body1">Add TODO</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card
              sx={{
                cursor: 'pointer',
                '&:hover': { boxShadow: 3 },
                transition: 'box-shadow 0.3s',
              }}
              onClick={() => (window.location.href = '/accounts')}
            >
              <CardContent>
                <Box display="flex" alignItems="center">
                  <BusinessIcon sx={{ mr: 2, color: 'success.main' }} />
                  <Typography variant="body1">Add Account</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card
              sx={{
                cursor: 'pointer',
                '&:hover': { boxShadow: 3 },
                transition: 'box-shadow 0.3s',
              }}
              onClick={() => (window.location.href = '/pipeline')}
            >
              <CardContent>
                <Box display="flex" alignItems="center">
                  <TrendingUpIcon sx={{ mr: 2, color: 'warning.main' }} />
                  <Typography variant="body1">Add Opportunity</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card
              sx={{
                cursor: 'pointer',
                '&:hover': { boxShadow: 3 },
                transition: 'box-shadow 0.3s',
              }}
              onClick={() => (window.location.href = '/business-dev')}
            >
              <CardContent>
                <Box display="flex" alignItems="center">
                  <PeopleIcon sx={{ mr: 2, color: 'error.main' }} />
                  <Typography variant="body1">Log Activity</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default Dashboard;

// Made with Bob
