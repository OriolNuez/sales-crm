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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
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
  Tabs,
  Tab,
  Autocomplete,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  Download as DownloadIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LinkedIn as LinkedInIcon,
  Person as PersonIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import contactService from '../services/contactService';
import activityService from '../services/activityService';
import accountService from '../services/accountService';

const ACTIVITY_TYPES = [
  { value: 'call', label: 'Call', icon: PhoneIcon, color: '#00E599' },
  { value: 'email', label: 'Email', icon: EmailIcon, color: '#6366F1' },
  { value: 'linkedin', label: 'LinkedIn', icon: LinkedInIcon, color: '#0A66C2' },
  { value: 'meeting', label: 'Meeting', icon: PersonIcon, color: '#8B5CF6' },
  { value: 'other', label: 'Other', icon: TrendingUpIcon, color: '#A855F7' },
];

const OUTCOME_OPTIONS = ['successful', 'unsuccessful', 'pending'];

const COLORS = ['#00E599', '#6366F1', '#8B5CF6', '#A855F7', '#C084FC'];

const BusinessDevelopment = () => {
  const [tabValue, setTabValue] = useState(0);
  const [contacts, setContacts] = useState([]);
  const [activities, setActivities] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [contactStats, setContactStats] = useState(null);
  const [activityStats, setActivityStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Contact dialog state
  const [openContactDialog, setOpenContactDialog] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [contactFormData, setContactFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    title: '',
    linkedin_url: '',
    account_id: null,
  });

  // Activity dialog state
  const [openActivityDialog, setOpenActivityDialog] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [activityFormData, setActivityFormData] = useState({
    type: 'call',
    contact_id: null,
    account_id: null,
    activity_date: new Date().toISOString().split('T')[0],
    duration: '',
    outcome: 'pending',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchContacts(),
        fetchActivities(),
        fetchAccounts(),
        fetchContactStats(),
        fetchActivityStats(),
        fetchChartData(),
      ]);
      setError('');
    } catch (err) {
      setError('Failed to load data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchContacts = async () => {
    const response = await contactService.getContacts();
    setContacts(response.data || []);
  };

  const fetchActivities = async () => {
    const response = await activityService.getActivities();
    setActivities(response.data || []);
  };

  const fetchAccounts = async () => {
    const response = await accountService.getAccounts();
    setAccounts(response.data || []);
  };

  const fetchContactStats = async () => {
    const response = await contactService.getStats();
    setContactStats(response.data || response);
  };

  const fetchActivityStats = async () => {
    const response = await activityService.getStats();
    setActivityStats(response.data || response);
  };

  const fetchChartData = async () => {
    const response = await activityService.getChartData(30);
    setChartData(response.data || []);
  };

  // Contact handlers
  const handleOpenContactDialog = (contact = null) => {
    if (contact) {
      setEditingContact(contact);
      setContactFormData({
        first_name: contact.first_name,
        last_name: contact.last_name,
        email: contact.email || '',
        phone: contact.phone || '',
        title: contact.title || '',
        linkedin_url: contact.linkedin_url || '',
        account_id: contact.account_id,
      });
    } else {
      setEditingContact(null);
      setContactFormData({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        title: '',
        linkedin_url: '',
        account_id: null,
      });
    }
    setOpenContactDialog(true);
  };

  const handleCloseContactDialog = () => {
    setOpenContactDialog(false);
    setEditingContact(null);
  };

  const handleSubmitContact = async () => {
    try {
      if (editingContact) {
        await contactService.updateContact(editingContact.id, contactFormData);
        setSuccess('Contact updated successfully');
      } else {
        await contactService.createContact(contactFormData);
        setSuccess('Contact created successfully');
      }
      handleCloseContactDialog();
      fetchContacts();
      fetchContactStats();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to save contact');
      console.error(err);
    }
  };

  const handleDeleteContact = async (id) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      try {
        await contactService.deleteContact(id);
        setSuccess('Contact deleted successfully');
        fetchContacts();
        fetchContactStats();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Failed to delete contact');
        console.error(err);
      }
    }
  };

  const handleImportContacts = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      setLoading(true);
      await contactService.importContacts(file);
      setSuccess('Contacts imported successfully');
      fetchContacts();
      fetchContactStats();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to import contacts');
      console.error(err);
    } finally {
      setLoading(false);
      event.target.value = '';
    }
  };

  const handleExportContacts = async () => {
    try {
      await contactService.exportContacts();
      setSuccess('Contacts exported successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to export contacts');
      console.error(err);
    }
  };

  // Activity handlers
  const handleOpenActivityDialog = (activity = null) => {
    if (activity) {
      setEditingActivity(activity);
      setActivityFormData({
        type: activity.type,
        contact_id: activity.contact_id,
        account_id: activity.account_id,
        activity_date: activity.activity_date.split('T')[0],
        duration: activity.duration || '',
        outcome: activity.outcome,
        notes: activity.notes || '',
      });
    } else {
      setEditingActivity(null);
      setActivityFormData({
        type: 'call',
        contact_id: null,
        account_id: null,
        activity_date: new Date().toISOString().split('T')[0],
        duration: '',
        outcome: 'pending',
        notes: '',
      });
    }
    setOpenActivityDialog(true);
  };

  const handleCloseActivityDialog = () => {
    setOpenActivityDialog(false);
    setEditingActivity(null);
  };

  const handleSubmitActivity = async () => {
    try {
      const submitData = {
        ...activityFormData,
        duration: activityFormData.duration ? parseInt(activityFormData.duration) : null,
      };

      if (editingActivity) {
        await activityService.updateActivity(editingActivity.id, submitData);
        setSuccess('Activity updated successfully');
      } else {
        await activityService.createActivity(submitData);
        setSuccess('Activity created successfully');
      }
      handleCloseActivityDialog();
      fetchActivities();
      fetchActivityStats();
      fetchChartData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to save activity');
      console.error(err);
    }
  };

  const handleDeleteActivity = async (id) => {
    if (window.confirm('Are you sure you want to delete this activity?')) {
      try {
        await activityService.deleteActivity(id);
        setSuccess('Activity deleted successfully');
        fetchActivities();
        fetchActivityStats();
        fetchChartData();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Failed to delete activity');
        console.error(err);
      }
    }
  };

  const getActivityTypeInfo = (type) => {
    return ACTIVITY_TYPES.find((t) => t.value === type) || ACTIVITY_TYPES[4];
  };

  const getOutcomeColor = (outcome) => {
    switch (outcome) {
      case 'successful':
        return 'success';
      case 'unsuccessful':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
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
        <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 3 }}>
          Business Development
        </Typography>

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
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <PersonIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                  <Box>
                    <Typography color="textSecondary" variant="body2">
                      Total Contacts
                    </Typography>
                    <Typography variant="h4">{contactStats?.total || 0}</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <TrendingUpIcon sx={{ fontSize: 40, color: 'success.main' }} />
                  <Box>
                    <Typography color="textSecondary" variant="body2">
                      Total Activities
                    </Typography>
                    <Typography variant="h4">{activityStats?.total || 0}</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <PhoneIcon sx={{ fontSize: 40, color: 'info.main' }} />
                  <Box>
                    <Typography color="textSecondary" variant="body2">
                      This Week
                    </Typography>
                    <Typography variant="h4" color="info.main">
                      {activityStats?.thisWeek || 0}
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
                  <TrendingUpIcon sx={{ fontSize: 40, color: 'secondary.main' }} />
                  <Box>
                    <Typography color="textSecondary" variant="body2">
                      Week over Week
                    </Typography>
                    <Typography variant="h4" color="secondary.main">
                      {activityStats?.weekOverWeekChange || 0}%
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Charts */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Activity Trend (Last 30 Days)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="#888" />
                  <YAxis stroke="#888" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1a1a1a',
                      border: '1px solid rgba(255,255,255,0.1)',
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="call" stroke="#00E599" strokeWidth={2} />
                  <Line type="monotone" dataKey="email" stroke="#6366F1" strokeWidth={2} />
                  <Line type="monotone" dataKey="linkedin" stroke="#0A66C2" strokeWidth={2} />
                  <Line type="monotone" dataKey="meeting" stroke="#8B5CF6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Activities by Type
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Calls', value: activityStats?.byType?.call || 0 },
                      { name: 'Emails', value: activityStats?.byType?.email || 0 },
                      { name: 'LinkedIn', value: activityStats?.byType?.linkedin || 0 },
                      { name: 'Meetings', value: activityStats?.byType?.meeting || 0 },
                      { name: 'Other', value: activityStats?.byType?.other || 0 },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {COLORS.map((color, index) => (
                      <Cell key={`cell-${index}`} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1a1a1a',
                      border: '1px solid rgba(255,255,255,0.1)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        </Grid>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={tabValue}
            onChange={(e, newValue) => setTabValue(newValue)}
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontSize: '1rem',
              },
            }}
          >
            <Tab label="Activities" />
            <Tab label="Contacts" />
          </Tabs>
        </Paper>

        {/* Activities Tab */}
        {tabValue === 0 && (
          <Box>
            <Box display="flex" justifyContent="flex-end" mb={2}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenActivityDialog()}
                sx={{
                  background: 'linear-gradient(135deg, #00E599 0%, #6366F1 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #00B377 0%, #4F46E5 100%)',
                  },
                }}
              >
                Log Activity
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Type</TableCell>
                    <TableCell>Contact</TableCell>
                    <TableCell>Account</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Outcome</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {activities.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <Typography variant="body2" color="textSecondary" sx={{ py: 3 }}>
                          No activities yet. Click "Log Activity" to get started.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    activities.map((activity) => {
                      const typeInfo = getActivityTypeInfo(activity.type);
                      const TypeIcon = typeInfo.icon;
                      return (
                        <TableRow key={activity.id} hover>
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={1}>
                              <TypeIcon sx={{ color: typeInfo.color, fontSize: 20 }} />
                              <Typography>{typeInfo.label}</Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            {activity.Contact
                              ? `${activity.Contact.first_name} ${activity.Contact.last_name}`
                              : '-'}
                          </TableCell>
                          <TableCell>{activity.Account?.name || '-'}</TableCell>
                          <TableCell>
                            {new Date(activity.activity_date).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{activity.duration ? `${activity.duration} min` : '-'}</TableCell>
                          <TableCell>
                            <Chip
                              label={activity.outcome}
                              color={getOutcomeColor(activity.outcome)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              onClick={() => handleOpenActivityDialog(activity)}
                              sx={{ color: 'primary.main' }}
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteActivity(activity.id)}
                              sx={{ color: 'error.main' }}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* Contacts Tab */}
        {tabValue === 1 && (
          <Box>
            <Box display="flex" justifyContent="flex-end" gap={2} mb={2}>
              <input
                accept=".xlsx,.xls,.csv"
                style={{ display: 'none' }}
                id="import-contacts-file"
                type="file"
                onChange={handleImportContacts}
              />
              <label htmlFor="import-contacts-file">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<UploadIcon />}
                  sx={{
                    borderColor: 'primary.main',
                    color: 'primary.main',
                    '&:hover': {
                      borderColor: 'primary.light',
                      backgroundColor: 'rgba(0, 229, 153, 0.05)',
                    },
                  }}
                >
                  Import
                </Button>
              </label>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={handleExportContacts}
                sx={{
                  borderColor: 'secondary.main',
                  color: 'secondary.main',
                  '&:hover': {
                    borderColor: 'secondary.light',
                    backgroundColor: 'rgba(99, 102, 241, 0.05)',
                  },
                }}
              >
                Export
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenContactDialog()}
                sx={{
                  background: 'linear-gradient(135deg, #00E599 0%, #6366F1 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #00B377 0%, #4F46E5 100%)',
                  },
                }}
              >
                Add Contact
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Title</TableCell>
                    <TableCell>Account</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {contacts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <Typography variant="body2" color="textSecondary" sx={{ py: 3 }}>
                          No contacts yet. Click "Add Contact" or "Import" to get started.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    contacts.map((contact) => (
                      <TableRow key={contact.id} hover>
                        <TableCell>
                          <Typography fontWeight={600}>
                            {contact.first_name} {contact.last_name}
                          </Typography>
                        </TableCell>
                        <TableCell>{contact.email || '-'}</TableCell>
                        <TableCell>{contact.phone || '-'}</TableCell>
                        <TableCell>{contact.title || '-'}</TableCell>
                        <TableCell>{contact.Account?.name || '-'}</TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenContactDialog(contact)}
                            sx={{ color: 'primary.main' }}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteContact(contact.id)}
                            sx={{ color: 'error.main' }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Box>

      {/* Contact Dialog */}
      <Dialog open={openContactDialog} onClose={handleCloseContactDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingContact ? 'Edit Contact' : 'Add Contact'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={contactFormData.first_name}
                  onChange={(e) =>
                    setContactFormData({ ...contactFormData, first_name: e.target.value })
                  }
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  value={contactFormData.last_name}
                  onChange={(e) =>
                    setContactFormData({ ...contactFormData, last_name: e.target.value })
                  }
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={contactFormData.email}
                  onChange={(e) =>
                    setContactFormData({ ...contactFormData, email: e.target.value })
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={contactFormData.phone}
                  onChange={(e) =>
                    setContactFormData({ ...contactFormData, phone: e.target.value })
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Title"
                  value={contactFormData.title}
                  onChange={(e) =>
                    setContactFormData({ ...contactFormData, title: e.target.value })
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="LinkedIn URL"
                  value={contactFormData.linkedin_url}
                  onChange={(e) =>
                    setContactFormData({ ...contactFormData, linkedin_url: e.target.value })
                  }
                  placeholder="https://linkedin.com/in/..."
                />
              </Grid>
              <Grid item xs={12}>
                <Autocomplete
                  options={accounts}
                  getOptionLabel={(option) => option.name}
                  value={accounts.find((a) => a.id === contactFormData.account_id) || null}
                  onChange={(e, newValue) =>
                    setContactFormData({ ...contactFormData, account_id: newValue?.id || null })
                  }
                  renderInput={(params) => <TextField {...params} label="Account" />}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseContactDialog}>Cancel</Button>
          <Button
            onClick={handleSubmitContact}
            variant="contained"
            disabled={!contactFormData.first_name || !contactFormData.last_name}
            sx={{
              background: 'linear-gradient(135deg, #00E599 0%, #6366F1 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #00B377 0%, #4F46E5 100%)',
              },
            }}
          >
            {editingContact ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Activity Dialog */}
      <Dialog open={openActivityDialog} onClose={handleCloseActivityDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingActivity ? 'Edit Activity' : 'Log Activity'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Activity Type</InputLabel>
                  <Select
                    value={activityFormData.type}
                    label="Activity Type"
                    onChange={(e) =>
                      setActivityFormData({ ...activityFormData, type: e.target.value })
                    }
                  >
                    {ACTIVITY_TYPES.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <type.icon sx={{ fontSize: 20, color: type.color }} />
                          {type.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Autocomplete
                  options={contacts}
                  getOptionLabel={(option) => `${option.first_name} ${option.last_name}`}
                  value={contacts.find((c) => c.id === activityFormData.contact_id) || null}
                  onChange={(e, newValue) =>
                    setActivityFormData({ ...activityFormData, contact_id: newValue?.id || null })
                  }
                  renderInput={(params) => <TextField {...params} label="Contact" />}
                />
              </Grid>
              <Grid item xs={12}>
                <Autocomplete
                  options={accounts}
                  getOptionLabel={(option) => option.name}
                  value={accounts.find((a) => a.id === activityFormData.account_id) || null}
                  onChange={(e, newValue) =>
                    setActivityFormData({ ...activityFormData, account_id: newValue?.id || null })
                  }
                  renderInput={(params) => <TextField {...params} label="Account" />}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date"
                  type="date"
                  value={activityFormData.activity_date}
                  onChange={(e) =>
                    setActivityFormData({ ...activityFormData, activity_date: e.target.value })
                  }
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Duration (minutes)"
                  type="number"
                  value={activityFormData.duration}
                  onChange={(e) =>
                    setActivityFormData({ ...activityFormData, duration: e.target.value })
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Outcome</InputLabel>
                  <Select
                    value={activityFormData.outcome}
                    label="Outcome"
                    onChange={(e) =>
                      setActivityFormData({ ...activityFormData, outcome: e.target.value })
                    }
                  >
                    {OUTCOME_OPTIONS.map((outcome) => (
                      <MenuItem key={outcome} value={outcome}>
                        {outcome.charAt(0).toUpperCase() + outcome.slice(1)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  value={activityFormData.notes}
                  onChange={(e) =>
                    setActivityFormData({ ...activityFormData, notes: e.target.value })
                  }
                  multiline
                  rows={3}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseActivityDialog}>Cancel</Button>
          <Button
            onClick={handleSubmitActivity}
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #00E599 0%, #6366F1 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #00B377 0%, #4F46E5 100%)',
              },
            }}
          >
            {editingActivity ? 'Update' : 'Log'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default BusinessDevelopment;

// Made with Bob
