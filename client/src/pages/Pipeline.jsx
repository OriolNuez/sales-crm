import { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Autocomplete,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  DragIndicator as DragIcon,
  AttachMoney as MoneyIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import opportunityService from '../services/opportunityService';
import accountService from '../services/accountService';

const STAGES = [
  { value: 'engage', label: 'Engage', color: '#6366F1' },
  { value: 'qualify', label: 'Qualify', color: '#8B5CF6' },
  { value: 'design', label: 'Design', color: '#A855F7' },
  { value: 'propose', label: 'Propose', color: '#C084FC' },
  { value: 'negotiate', label: 'Negotiate', color: '#E879F9' },
  { value: 'closing', label: 'Closing', color: '#F0ABFC' },
  { value: 'won', label: 'Won', color: '#00E599' },
  { value: 'lost', label: 'Lost', color: '#EF4444' },
];

const Pipeline = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingOpportunity, setEditingOpportunity] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    account_id: null,
    stage: 'engage',
    amount: '',
    probability: 50,
    expected_close_date: '',
    salesforce_link: '',
    description: '',
  });

  useEffect(() => {
    fetchOpportunities();
    fetchAccounts();
    fetchStats();
  }, []);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      const response = await opportunityService.getOpportunities();
      setOpportunities(response.data || []);
      setError('');
    } catch (err) {
      setError('Failed to load opportunities');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAccounts = async () => {
    try {
      const response = await accountService.getAccounts();
      setAccounts(response.data || []);
    } catch (err) {
      console.error('Failed to load accounts:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await opportunityService.getStats();
      setStats(response.data || response);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const handleOpenDialog = (opportunity = null) => {
    if (opportunity) {
      setEditingOpportunity(opportunity);
      setFormData({
        name: opportunity.name,
        account_id: opportunity.account_id,
        stage: opportunity.stage,
        amount: opportunity.amount || '',
        probability: opportunity.probability || 50,
        expected_close_date: opportunity.expected_close_date
          ? opportunity.expected_close_date.split('T')[0]
          : '',
        salesforce_link: opportunity.salesforce_link || '',
        description: opportunity.description || '',
      });
    } else {
      setEditingOpportunity(null);
      setFormData({
        name: '',
        account_id: null,
        stage: 'engage',
        amount: '',
        probability: 50,
        expected_close_date: '',
        salesforce_link: '',
        description: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingOpportunity(null);
  };

  const handleSubmit = async () => {
    try {
      const submitData = {
        ...formData,
        amount: formData.amount ? parseFloat(formData.amount) : null,
      };

      if (editingOpportunity) {
        await opportunityService.updateOpportunity(editingOpportunity.id, submitData);
        setSuccess('Opportunity updated successfully');
      } else {
        await opportunityService.createOpportunity(submitData);
        setSuccess('Opportunity created successfully');
      }
      handleCloseDialog();
      fetchOpportunities();
      fetchStats();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to save opportunity');
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this opportunity?')) {
      try {
        await opportunityService.deleteOpportunity(id);
        setSuccess('Opportunity deleted successfully');
        fetchOpportunities();
        fetchStats();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Failed to delete opportunity');
        console.error(err);
      }
    }
  };

  const handleStageChange = async (opportunityId, newStage) => {
    try {
      await opportunityService.updateOpportunity(opportunityId, { stage: newStage });
      fetchOpportunities();
      fetchStats();
      setSuccess('Stage updated successfully');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError('Failed to update stage');
      console.error(err);
    }
  };

  const getOpportunitiesByStage = (stage) => {
    return opportunities.filter((opp) => opp.stage === stage);
  };

  const formatCurrency = (amount) => {
    if (!amount) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
            Sales Pipeline
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{
              background: 'linear-gradient(135deg, #00E599 0%, #6366F1 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #00B377 0%, #4F46E5 100%)',
              },
            }}
          >
            Add Opportunity
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        {/* Statistics Cards */}
        {stats && (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" gap={2}>
                    <TrendingUpIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                    <Box>
                      <Typography color="textSecondary" variant="body2">
                        Total Opportunities
                      </Typography>
                      <Typography variant="h4">{stats.total || 0}</Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" gap={2}>
                    <MoneyIcon sx={{ fontSize: 40, color: 'success.main' }} />
                    <Box>
                      <Typography color="textSecondary" variant="body2">
                        Total Value
                      </Typography>
                      <Typography variant="h5" color="success.main">
                        {formatCurrency(stats.totalValue || 0)}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" gap={2}>
                    <MoneyIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                    <Box>
                      <Typography color="textSecondary" variant="body2">
                        Won
                      </Typography>
                      <Typography variant="h5" color="primary.main">
                        {formatCurrency(stats.wonValue || 0)}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" gap={2}>
                    <TrendingUpIcon sx={{ fontSize: 40, color: 'info.main' }} />
                    <Box>
                      <Typography color="textSecondary" variant="body2">
                        Win Rate
                      </Typography>
                      <Typography variant="h4" color="info.main">
                        {stats.winRate || 0}%
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Kanban Board */}
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            overflowX: 'auto',
            pb: 2,
            '&::-webkit-scrollbar': {
              height: 8,
            },
            '&::-webkit-scrollbar-track': {
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: 4,
            },
            '&::-webkit-scrollbar-thumb': {
              background: 'rgba(0, 229, 153, 0.3)',
              borderRadius: 4,
              '&:hover': {
                background: 'rgba(0, 229, 153, 0.5)',
              },
            },
          }}
        >
          {STAGES.map((stage) => {
            const stageOpportunities = getOpportunitiesByStage(stage.value);
            const stageValue = stageOpportunities.reduce(
              (sum, opp) => sum + (opp.amount || 0),
              0
            );

            return (
              <Box
                key={stage.value}
                sx={{
                  minWidth: 300,
                  flex: '0 0 300px',
                }}
              >
                <Paper
                  sx={{
                    p: 2,
                    background: 'rgba(255, 255, 255, 0.02)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    minHeight: 400,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      mb: 2,
                      pb: 2,
                      borderBottom: `2px solid ${stage.color}`,
                    }}
                  >
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {stage.label}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {stageOpportunities.length} opportunities
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: stage.color }}>
                      {formatCurrency(stageValue)}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {stageOpportunities.map((opp) => (
                      <Card
                        key={opp.id}
                        sx={{
                          background: 'rgba(255, 255, 255, 0.03)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${stage.color}40`,
                            borderColor: stage.color,
                          },
                        }}
                      >
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, flex: 1 }}>
                              {opp.name}
                            </Typography>
                            <Box display="flex" gap={0.5}>
                              <IconButton
                                size="small"
                                onClick={() => handleOpenDialog(opp)}
                                sx={{ color: 'primary.main', p: 0.5 }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                size="small"
                                onClick={() => handleDelete(opp.id)}
                                sx={{ color: 'error.main', p: 0.5 }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </Box>

                          {opp.Account && (
                            <Typography variant="caption" color="textSecondary" display="block" mb={1}>
                              {opp.Account.name}
                            </Typography>
                          )}

                          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                            <Typography variant="h6" sx={{ color: stage.color }}>
                              {formatCurrency(opp.amount)}
                            </Typography>
                            <Chip
                              label={`${opp.probability}%`}
                              size="small"
                              sx={{
                                background: `${stage.color}20`,
                                color: stage.color,
                                fontWeight: 600,
                              }}
                            />
                          </Box>

                          {opp.expected_close_date && (
                            <Typography variant="caption" color="textSecondary">
                              Close: {new Date(opp.expected_close_date).toLocaleDateString()}
                            </Typography>
                          )}

                          {opp.salesforce_link && (
                            <Box mt={1}>
                              <a
                                href={opp.salesforce_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  color: '#00E599',
                                  textDecoration: 'none',
                                  fontSize: '0.75rem',
                                }}
                              >
                                View in Salesforce →
                              </a>
                            </Box>
                          )}

                          <FormControl fullWidth size="small" sx={{ mt: 2 }}>
                            <Select
                              value={opp.stage}
                              onChange={(e) => handleStageChange(opp.id, e.target.value)}
                              sx={{
                                fontSize: '0.75rem',
                                '& .MuiOutlinedInput-notchedOutline': {
                                  borderColor: `${stage.color}40`,
                                },
                              }}
                            >
                              {STAGES.map((s) => (
                                <MenuItem key={s.value} value={s.value}>
                                  {s.label}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </CardContent>
                      </Card>
                    ))}
                  </Box>
                </Paper>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingOpportunity ? 'Edit Opportunity' : 'Add Opportunity'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Opportunity Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <Autocomplete
                  options={accounts}
                  getOptionLabel={(option) => option.name}
                  value={accounts.find((a) => a.id === formData.account_id) || null}
                  onChange={(e, newValue) =>
                    setFormData({ ...formData, account_id: newValue?.id || null })
                  }
                  renderInput={(params) => (
                    <TextField {...params} label="Account" required />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Stage</InputLabel>
                  <Select
                    value={formData.stage}
                    label="Stage"
                    onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                  >
                    {STAGES.map((stage) => (
                      <MenuItem key={stage.value} value={stage.value}>
                        {stage.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Amount"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  InputProps={{
                    startAdornment: <Typography sx={{ mr: 1 }}>$</Typography>,
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Probability (%)"
                  type="number"
                  value={formData.probability}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      probability: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)),
                    })
                  }
                  inputProps={{ min: 0, max: 100 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Expected Close Date"
                  type="date"
                  value={formData.expected_close_date}
                  onChange={(e) =>
                    setFormData({ ...formData, expected_close_date: e.target.value })
                  }
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Salesforce Link"
                  value={formData.salesforce_link}
                  onChange={(e) =>
                    setFormData({ ...formData, salesforce_link: e.target.value })
                  }
                  placeholder="https://salesforce.com/opportunity/..."
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  multiline
                  rows={3}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={!formData.name || !formData.account_id}
            sx={{
              background: 'linear-gradient(135deg, #00E599 0%, #6366F1 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #00B377 0%, #4F46E5 100%)',
              },
            }}
          >
            {editingOpportunity ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Pipeline;

// Made with Bob
