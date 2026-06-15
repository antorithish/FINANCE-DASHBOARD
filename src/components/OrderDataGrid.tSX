import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import {Box,Chip,TextField,MenuItem,Select,Button,Menu,FormControlLabel,Checkbox,Alert,} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import {DataGrid,Toolbar,ExportCsv,} from "@mui/x-data-grid";
import type {GridColDef,GridRenderCellParams,GridColumnVisibilityModel,} from "@mui/x-data-grid";

const labelOptions = ["GST Included", "Installation Included", "Special Price"];
const modelOptions = ["Series V", "Series IV", "Series V Max", "Series IV Max", "Series III"];
const floorOptions = ["G+1", "G+2", "G+3"];
const deliveryOptions = ["Standard", "Rapid", "Fast"];
const stageOptions = ["Approved", "Pending", "Rejected"];

type Order = {
  _id?: string;
  id?: string;
  orderId: string;
  customerName: string;
  assignee: string;
  model: string;
  floor: string;
  delivery: string;
  stage: string;
  labels: string[];
};

function CustomToolbar() {
  return (
    <Toolbar>
      <ExportCsv />
    </Toolbar>
  );
}

export default function OrdersDataGrid() {
  const [newOrderId, setNewOrderId] = useState("");
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newAssignee, setNewAssignee] = useState("");
  const [newModel, setNewModel] = useState("");
  const [newFloor, setNewFloor] = useState("");
  const [newDelivery, setNewDelivery] = useState("");
  const [newStage, setNewStage] = useState("");
  const [newLabels, setNewLabels] = useState<string[]>([]);
  const [rows, setRows] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const response = await fetch("http://localhost:3000/orders");
      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }
      const data = await response.json();
      setRows(data);
    } catch (error) {
      console.error(error);
      setErrorMessage(
        "Could not load orders. Check that the server at localhost:3000 is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOrder = async (
  id: number
) => {

  await fetch(
    `http://localhost:3000/orders/${id}`,
    {
      method: "DELETE",
    }
  );

  await loadOrders();

};

  useEffect(() => {
    loadOrders();
  }, []);

  const [orderIdFilter, setOrderIdFilter] = useState("");
  const [customerFilter, setCustomerFilter] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [labelsFilter, setLabelsFilter] = useState<string[]>([]);
  const [modelFilter, setModelFilter] = useState("");
  const [floorFilter, setFloorFilter] = useState("");
  const [deliveryFilter, setDeliveryFilter] = useState("");
  const [stageFilter, setStageFilter] = useState("");

  const filteredRows = rows.filter((row) => {const matchesOrderId = (row.orderId || "").toLowerCase().includes(orderIdFilter.toLowerCase());
    const matchesCustomer = (row.customerName || "").toLowerCase().includes(customerFilter.toLowerCase());
    const matchesAssignee = (row.assignee || "").toLowerCase().includes(assigneeFilter.toLowerCase());
    const matchesModel = modelFilter === "" || row.model === modelFilter;
    const matchesFloor = floorFilter === "" || row.floor === floorFilter;
    const matchesDelivery = deliveryFilter === "" || row.delivery === deliveryFilter;
    const matchesStage = stageFilter === "" || row.stage === stageFilter;
    const matchesLabels =labelsFilter.length === 0 || labelsFilter.some((selectedLabel) => (row.labels || []).includes(selectedLabel));
    return (
      matchesOrderId &&matchesCustomer &&matchesAssignee &&matchesModel &&matchesFloor &&matchesDelivery &&matchesStage &&matchesLabels);
  });

  const [columnVisibilityModel, setColumnVisibilityModel] = useState<GridColumnVisibilityModel>({});
  const [columnsMenuAnchor, setColumnsMenuAnchor] = useState<null | HTMLElement>(null);
  const renderHeaderWithFilter = (title: string, filterElement: ReactNode) => (
    <Box sx={{ display: "flex", flexDirection: "column", width: "100%", py: 1 }}>
      <Box sx={{ fontWeight: 600, mb: 1 }}>{title}</Box>
      {filterElement}
    </Box>
  );

  const columns: GridColDef[] = [
    {
      field: "labels",
      headerName: "Custom Label",
      width: 260,
      sortable: false,
      renderHeader: () =>
        renderHeaderWithFilter(
          "Custom Label",
          <Select
            multiple
            size="small"
            displayEmpty
            value={labelsFilter}
            onChange={(e) => setLabelsFilter(e.target.value as string[])}
            fullWidth
            renderValue={(selected) =>
              selected.length === 0 ? (
                <Box sx={{ color: "text.disabled" }}>Select Labels</Box>
              ) : (
                `${selected.length} selected`
              )
            }
          >
            {labelOptions.map((label) => (
              <MenuItem key={label} value={label}>
                {label}
              </MenuItem>
            ))}
          </Select>
        ),
      renderCell: (params: GridRenderCellParams) => (
        <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
          {(params.row.labels || []).map((label: string) => (
            <Chip key={label} label={label} size="small" />
          ))}
        </Box>
      ),
    },
{
  field: "actions",
  headerName: "Actions",
  width: 120,
  sortable: false,

  renderCell: (params) => (
    <Button
      color="error"
      onClick={() =>
        handleDeleteOrder(params.row.id)
      }
    >
      Delete
    </Button>
  ),
},

    {
      field: "orderId",
      headerName: "Order ID",
      width: 150,
      sortable: false,
      renderHeader: () =>
        renderHeaderWithFilter(
          "Order ID",
          <TextField
            size="small"
            placeholder="Search"
            value={orderIdFilter}
            onChange={(e) => setOrderIdFilter(e.target.value)}
            fullWidth
          />
        ),
    },

    {
      field: "customerName",
      headerName: "Customer Name",
      width: 180,
      sortable: false,
      renderHeader: () =>
        renderHeaderWithFilter(
          "Customer Name",
          <TextField
            size="small"
            placeholder="Search"
            value={customerFilter}
            onChange={(e) => setCustomerFilter(e.target.value)}
            fullWidth
          />
        ),
    },

    {
      field: "assignee",
      headerName: "Assignee",
      width: 160,
      sortable: false,
      renderHeader: () =>
        renderHeaderWithFilter(
          "Assignee",
          <TextField
            size="small"
            placeholder="Search"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            fullWidth
          />
        ),
    },

    {
      field: "model",
      headerName: "Models",
      width: 170,
      sortable: false,
      renderHeader: () =>
        renderHeaderWithFilter(
          "Models",
          <Select
            size="small"
            displayEmpty
            value={modelFilter}
            onChange={(e) => setModelFilter(e.target.value)}
            fullWidth
            renderValue={(selected) =>
              selected === "" ? (
                <Box sx={{ color: "text.disabled" }}>Models</Box>
              ) : (
                selected
              )
            }
          >
            <MenuItem value="">All</MenuItem>
            {modelOptions.map((model) => (
              <MenuItem key={model} value={model}>
                {model}
              </MenuItem>
            ))}
          </Select>
        ),
    },

    {
      field: "floor",
      headerName: "Floors",
      width: 130,
      sortable: false,
      renderHeader: () =>
        renderHeaderWithFilter(
          "Floors",
          <Select
            size="small"
            displayEmpty
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            fullWidth
            renderValue={(selected) =>
              selected === "" ? (
                <Box sx={{ color: "text.disabled" }}>Floors</Box>
              ) : (
                selected
              )
            }
          >
            <MenuItem value="">All</MenuItem>
            {floorOptions.map((floor) => (
              <MenuItem key={floor} value={floor}>
                {floor}
              </MenuItem>
            ))}
          </Select>
        ),
    },

    {
      field: "delivery",
      headerName: "Delivery",
      width: 160,
      sortable: false,
      renderHeader: () =>
        renderHeaderWithFilter(
          "Delivery",
          <Select
            size="small"
            displayEmpty
            value={deliveryFilter}
            onChange={(e) => setDeliveryFilter(e.target.value)}
            fullWidth
            renderValue={(selected) =>
              selected === "" ? (
                <Box sx={{ color: "text.disabled" }}>Delivery</Box>
              ) : (
                selected
              )
            }
          >
            <MenuItem value="">All</MenuItem>
            {deliveryOptions.map((delivery) => (
              <MenuItem key={delivery} value={delivery}>
                {delivery}
              </MenuItem>
            ))}
          </Select>
        ),
      renderCell: (params: GridRenderCellParams) => (
        <Chip label={params.row.delivery || "-"} size="small" color="primary" />
      ),
    },

    {
      field: "stage",
      headerName: "Stages",
      width: 160,
      sortable: false,
      renderHeader: () =>
        renderHeaderWithFilter(
          "Stages",
          <Select
            size="small"
            displayEmpty
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            fullWidth
            renderValue={(selected) =>
              selected === "" ? (
                <Box sx={{ color: "text.disabled" }}>Stage</Box>
              ) : (
                selected
              )
            }
          >
            <MenuItem value="">All</MenuItem>
            {stageOptions.map((stage) => (
              <MenuItem key={stage} value={stage}>
                {stage}
              </MenuItem>
            ))}
          </Select>
        ),
      renderCell: (params: GridRenderCellParams) => (
        <Chip
          label={params.row.stage || "-"}
          size="small"
          color={
            params.row.stage === "Approved"
              ? "success"
              : params.row.stage === "Pending"
              ? "warning"
              : "error"
          }
        />
      ),
    },
  ];

  const handleCreateOrder = async () => {
    if (!newOrderId.trim() || !newCustomerName.trim()) {
      setErrorMessage("Order ID and Customer Name are required to create an order.");
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: newOrderId,
          customerName: newCustomerName,
          assignee: newAssignee,
          model: newModel,
          floor: newFloor,
          delivery: newDelivery,
          stage: newStage,
          labels: newLabels,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }

      await loadOrders();

      setNewOrderId("");
      setNewCustomerName("");
      setNewAssignee("");
      setNewModel("");
      setNewFloor("");
      setNewDelivery("");
      setNewStage("");
      setNewLabels([]);
    } catch (error) {
      console.error(error);
      setErrorMessage("Could not create the order. Please try again.");
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorMessage("")}>
          {errorMessage}
        </Alert>
      )}

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2, alignItems: "center" }}>
        <TextField
          label="Order ID"
          size="small"
          value={newOrderId}
          onChange={(e) => setNewOrderId(e.target.value)}
        />

        <TextField
          label="Customer Name"
          size="small"
          value={newCustomerName}
          onChange={(e) => setNewCustomerName(e.target.value)}
        />

        <TextField
          label="Assignee"
          size="small"
          value={newAssignee}
          onChange={(e) => setNewAssignee(e.target.value)}
        />

        <Select
          value={newModel}
          displayEmpty
          size="small"
          onChange={(e) => setNewModel(e.target.value)}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="">Select Model</MenuItem>
          {modelOptions.map((model) => (
            <MenuItem key={model} value={model}>
              {model}
            </MenuItem>
          ))}
        </Select>

        <Select
          value={newFloor}
          displayEmpty
          size="small"
          onChange={(e) => setNewFloor(e.target.value)}
          sx={{ minWidth: 130 }}
        >
          <MenuItem value="">Select Floor</MenuItem>
          {floorOptions.map((floor) => (
            <MenuItem key={floor} value={floor}>
              {floor}
            </MenuItem>
          ))}
        </Select>

        <Select
          value={newDelivery}
          displayEmpty
          size="small"
          onChange={(e) => setNewDelivery(e.target.value)}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">Select Delivery</MenuItem>
          {deliveryOptions.map((delivery) => (
            <MenuItem key={delivery} value={delivery}>
              {delivery}
            </MenuItem>
          ))}
        </Select>

        <Select
          value={newStage}
          displayEmpty
          size="small"
          onChange={(e) => setNewStage(e.target.value)}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">Select Stage</MenuItem>
          {stageOptions.map((stage) => (
            <MenuItem key={stage} value={stage}>
              {stage}
            </MenuItem>
          ))}
        </Select>

        <Select
          multiple
          displayEmpty
          size="small"
          value={newLabels}
          onChange={(e) =>
            setNewLabels(
              typeof e.target.value === "string"
                ? e.target.value.split(",")
                : (e.target.value as string[])
            )
          }
          sx={{ minWidth: 200 }}
          renderValue={(selected) =>
            (selected as string[]).length === 0
              ? "Select Labels"
              : `${(selected as string[]).length} selected`
          }
        >
          {labelOptions.map((label) => (
            <MenuItem key={label} value={label}>
              {label}
            </MenuItem>
          ))}
        </Select>

        <Button
          startIcon={<ViewColumnIcon />}
          variant="outlined"
          onClick={(e) => setColumnsMenuAnchor(e.currentTarget)}
        >
          Manage Columns
        </Button>
        <Menu
          anchorEl={columnsMenuAnchor}
          open={Boolean(columnsMenuAnchor)}
          onClose={() => setColumnsMenuAnchor(null)}
        >
          {columns.map((col) => (
            <MenuItem key={col.field} dense>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={columnVisibilityModel[col.field] !== false}
                    onChange={(e) =>
                      setColumnVisibilityModel((prev) => ({
                        ...prev,
                        [col.field]: e.target.checked,
                      }))
                    }
                  />
                }
                label={col.headerName}
              />
            </MenuItem>
          ))}
        </Menu>

        <Button startIcon={<RefreshIcon />} variant="outlined" onClick={loadOrders}>
          Refresh
        </Button>

        <Button variant="contained" onClick={handleCreateOrder}>
          Create Order
        </Button>
      </Box>

      <Box sx={{ height: 650, width: "100%" }}>
        <DataGrid
          rows={filteredRows}
          columns={columns}
          getRowId={(row) => row._id ?? row.id ?? row.orderId}
          loading={loading}
          columnVisibilityModel={columnVisibilityModel}
          onColumnVisibilityModelChange={setColumnVisibilityModel}
          slots={{ toolbar: CustomToolbar }}
          columnHeaderHeight={100}
          pageSizeOptions={[5, 10, 20]}
          initialState={{
            pagination: {
              paginationModel: { pageSize: 10, page: 0 },
            },
          }}
          sx={{
            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "#EEF2FF",
              fontWeight: 600,
            },
            "& .MuiDataGrid-columnHeaderTitleContainer": {
              alignItems: "flex-start",
            },
          }}
        />
      </Box>
    </Box>
  );
}
