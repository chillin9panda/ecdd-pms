import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { API_BASE_URL } from "../../config/api";
import { organizationName } from "../../config/Constants";
import { toast } from "sonner";
import { Check, Plus, X, Loader2 } from "lucide-react";

interface DisabilityType {
  id: string;
  name: string;
}

interface BeneficiaryType {
  id: string;
  name: string;
}

const EditBeneficiary: React.FC = () => {
  const { beneficiaryId } = useParams<{ beneficiaryId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const rolePath = location.pathname.split('/')[1];

  // Base Info States
  const [title, setTitle] = useState("");
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("Male");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [isDisabled, setIsDisabled] = useState(false);
  const [selectedDisabilityTypeIds, setSelectedDisabilityTypeIds] = useState<string[]>([]);
  const [selectedBeneficiaryTypeId, setSelectedBeneficiaryTypeId] = useState("");

  // System Reference Lookups
  const [beneficiaryTypes, setBeneficiaryTypes] = useState<BeneficiaryType[]>([]);
  const [disabilityTypes, setDisabilityTypes] = useState<DisabilityType[]>([]);

  // Async Activity Trackers
  const [fetchingDetails, setFetchingDetails] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadingDisabilities, setLoadingDisabilities] = useState(false);

  // Modal State Machines
  const [isDisabilityModalOpen, setIsDisabilityModalOpen] = useState<boolean>(false);
  const [isBeneficiaryTypeModalOpen, setIsBeneficiaryTypeModalOpen] = useState<boolean>(false);

  // New Type Dynamic Creation States
  const [newDisabilityName, setNewDisabilityName] = useState<string>("");
  const [newDisabilityDescription, setNewDisabilityDescription] = useState<string>("");
  const [isAddingDisabilityType, setIsAddingDisabilityType] = useState<boolean>(false);

  const [newBenTypeName, setNewBenTypeName] = useState<string>("");
  const [newBenTypeDescription, setNewBenTypeDescription] = useState<string>("");
  const [isAddingBenType, setIsAddingBenType] = useState<boolean>(false);

  useEffect(() => {
    document.title = `${organizationName} | Edit Beneficiary`;
  }, []);

  // --- METADATA HELPERS FOR MAP RESPONSE PARSING ---
  const extractNestedId = (metaList: Record<string, string>[] | null | undefined): string => {
    if (!metaList || !metaList.length) return "";
    const match = metaList.find(item => item["id"]);
    return match ? match["id"] : "";
  };

  // --- CORE LOOKUP FETCHERS ---
  const fetchBeneficiaryTypes = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/BeneficiaryType/minimal`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setBeneficiaryTypes(data?.beneficiaryTypes || []);
      }
    } catch {
      toast.error("Unable to load beneficiary types reference list");
    }
  }, []);

  const fetchDisabilityTypes = useCallback(async () => {
    setLoadingDisabilities(true);
    try {
      const res = await fetch(`${API_BASE_URL}/DisabilityType/minimal`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        const list = data?.disabilityTypesMinimal || (Array.isArray(data) ? data : []);
        setDisabilityTypes(list);
      }
    } catch {
      toast.error("Unable to load disability types reference list");
    } finally {
      setLoadingDisabilities(false);
    }
  }, []);

  // --- INITIAL COMPONENT LIFECYCLE DISPATCHER ---
  useEffect(() => {
    const loadDataPipeline = async () => {
      if (!beneficiaryId) return;
      setFetchingDetails(true);

      // Load master lookup selectors first
      await fetchBeneficiaryTypes();
      await fetchDisabilityTypes();

      try {
        const res = await fetch(`${API_BASE_URL}/beneficiary/detail/${beneficiaryId}`, {
          credentials: "include",
        });

        if (res.ok) {
          const detail = await res.json();

          setTitle(detail.title || "");
          setFirstName(detail.firstName || "");
          setMiddleName(detail.middleName || "");
          setLastName(detail.lastName || "");
          setGender(detail.gender || "Male");
          setPhoneNumber(detail.phoneNumber || "");
          setEmail(detail.email || "");
          setAddress(detail.address || "");
          setIsDisabled(detail.isDisabled || false);

          // Extract single raw ISO date string from LocalDateTime field
          if (detail.dateOfBirth) {
            setDateOfBirth(detail.dateOfBirth.split("T")[0]);
          }

          // Parse Type Map arrays from records
          const bTypeId = extractNestedId(detail.beneficiaryType);
          setSelectedBeneficiaryTypeId(bTypeId);

          if (detail.disabilities?.disabilities) {
            const mappedIds = detail.disabilities.disabilities.map((d: any) => {
              if (Array.isArray(d.disabilityType)) {
                const match = d.disabilityType.find((item: Record<string, string>) => item["disabilityId"]);
                return match ? match["disabilityId"] : null;
              }
              return null;
            });

            setSelectedDisabilityTypeIds(mappedIds.filter(Boolean));
          }
        } else {
          toast.error("Beneficiary record could not be fetched from database");
          navigate(`/${rolePath}/beneficiaries`);
        }
      } catch (err) {
        toast.error("Network interface error occurred loading beneficiary data");
      } finally {
        setFetchingDetails(false);
      }
    };

    loadDataPipeline();
  }, [beneficiaryId, fetchBeneficiaryTypes, fetchDisabilityTypes, navigate, rolePath]);

  // Handle lazy sync variables when flipping checkbox
  useEffect(() => {
    if (!isDisabled) {
      setSelectedDisabilityTypeIds([]);
    }
  }, [isDisabled]);

  const toggleDisability = (id: string) => {
    setSelectedDisabilityTypeIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // --- TRANSACTION SUBMISSIONS ---
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firstName || !middleName || !lastName || !phoneNumber || !dateOfBirth || !selectedBeneficiaryTypeId) {
      toast.error("Please fill in all required fields including Beneficiary Type.");
      return;
    }

    if (isDisabled && selectedDisabilityTypeIds.length === 0) {
      toast.error("Please select at least one active disability type selection.");
      return;
    }

    setSaving(true);
    try {
      // Constructs payload explicitly targeted to your backend record model
      const requestBody = {
        id: beneficiaryId,
        title,
        firstName,
        middleName,
        lastName,
        gender, // Matches Enum string structure
        phoneNumber,
        email,
        address,
        dateOfBirth: `${dateOfBirth}T00:00:00`, // LocalDateTime padding format match
        isDisabled,
        beneficiaryTypeId: selectedBeneficiaryTypeId,
        disabilityTypeIds: selectedDisabilityTypeIds,
      };

      const res = await fetch(`${API_BASE_URL}/beneficiary/update`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (res.ok) {
        toast.success("Beneficiary information updated successfully");
        navigate(`/${rolePath}/beneficiaries`);
      } else {
        const error = await res.text();
        toast.error(`Update failed: ${error || res.statusText}`);
      }
    } catch {
      toast.error("Network communication failure during mutation cycle");
    } finally {
      setSaving(false);
    }
  };

  // Dynamic Type Insertion Callbacks (Mirrors your form inline modals)
  const handleAddBeneficiaryType = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!newBenTypeName.trim() || !newBenTypeDescription.trim()) {
      toast.error("Both Name and Description are required");
      return;
    }
    setIsAddingBenType(true);
    try {
      const res = await fetch(`${API_BASE_URL}/BeneficiaryType/create`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newBenTypeName, description: newBenTypeDescription }),
      });
      if (res.ok) {
        toast.success("New beneficiary type created");
        setNewBenTypeName("");
        setNewBenTypeDescription("");
        setIsBeneficiaryTypeModalOpen(false);
        await fetchBeneficiaryTypes();
      }
    } catch {
      toast.error("Failed to append entry upstream");
    } finally {
      setIsAddingBenType(false);
    }
  };

  const handleAddDisabilityType = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!newDisabilityName.trim()) {
      toast.error("Name is required");
      return;
    }
    setIsAddingDisabilityType(true);
    try {
      const res = await fetch(`${API_BASE_URL}/DisabilityType/create`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newDisabilityName, desctiption: newDisabilityDescription }),
      });
      if (res.ok) {
        toast.success("New disability type appended");
        setNewDisabilityName("");
        setNewDisabilityDescription("");
        setIsDisabilityModalOpen(false);
        await fetchDisabilityTypes();
      }
    } catch {
      toast.error("Failed to append entry upstream");
    } finally {
      setIsAddingDisabilityType(false);
    }
  };

  if (fetchingDetails) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className="h-8 w-8 text-green-800 animate-spin" />
        <p className="text-sm font-medium text-gray-500 tracking-wide">Syncing Target Profile Data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Beneficiary</h1>
          <p className="text-gray-600 mt-1">Modify record properties and baseline parameters for this profile asset.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate(`/${rolePath}/beneficiaries`)}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
        >
          Back to Beneficiaries
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
              placeholder="e.g. Mr, Ms, Dr"
            />
          </label>

          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Gender *</span>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">First Name *</span>
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Middle Name *</span>
            <input
              value={middleName}
              onChange={(e) => setMiddleName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Last Name *</span>
            <input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Phone Number *</span>
            <input
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Date of Birth *</span>
            <input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Address</span>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Beneficiary Type *</span>
            <div className="flex gap-2">
              <select
                value={selectedBeneficiaryTypeId}
                onChange={(e) => setSelectedBeneficiaryTypeId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
              >
                <option value="">Select a type...</option>
                {beneficiaryTypes.map((type) => (
                  <option key={type.id} value={type.id}>{type.name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setIsBeneficiaryTypeModalOpen(true)}
                className="p-2.5 bg-gray-50 border border-gray-200 text-gray-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          <div className="flex items-end pb-2">
            <label className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isDisabled}
                onChange={(e) => setIsDisabled(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Beneficiary has a disability
            </label>
          </div>
        </div>

        <div className="space-y-6">
          {isDisabled && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Select Disability Types</span>
                <button
                  type="button"
                  onClick={() => setIsDisabilityModalOpen(true)}
                  className="flex items-center gap-1 px-2 py-1 text-xs font-semibold text-green-800 hover:bg-green-50 rounded-lg transition-colors border border-transparent hover:border-green-200"
                >
                  <Plus size={16} /> Add New
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {disabilityTypes.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => toggleDisability(type.id)}
                    className={`flex items-center justify-between px-4 py-2 text-sm rounded-lg border transition-all ${selectedDisabilityTypeIds.includes(type.id)
                      ? "bg-green-100 border-green-300 text-green-800"
                      : "bg-white border-gray-200 text-gray-600 hover:border-green-200"
                      }`}
                  >
                    {type.name}
                    {selectedDisabilityTypeIds.includes(type.id) && <Check size={14} />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end pt-6 border-t border-gray-100">
          <button
            type="button"
            onClick={() => navigate(`/${rolePath}/beneficiaries`)}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-green-800 rounded-lg hover:bg-green-900 transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Updating..." : "Save Changes"}
          </button>
        </div>
      </form>

      {/* --- INLINE SUB-RESOURCE CREATION MODALS --- */}
      {isBeneficiaryTypeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">New Beneficiary Type</h3>
              <button onClick={() => setIsBeneficiaryTypeModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Type Name *</label>
                <input autoFocus value={newBenTypeName} onChange={(e) => setNewBenTypeName(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-800/20 focus:bg-white transition" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Description *</label>
                <textarea value={newBenTypeDescription} onChange={(e) => setNewBenTypeDescription(e.target.value)} rows={3} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-800/20 focus:bg-white transition resize-none" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50/50 border-t border-gray-100">
              <button type="button" onClick={() => setIsBeneficiaryTypeModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition">Cancel</button>
              <button type="button" disabled={isAddingBenType || !newBenTypeName.trim() || !newBenTypeDescription.trim()} onClick={handleAddBeneficiaryType} className="px-6 py-2 text-sm font-bold text-white bg-green-800 rounded-xl hover:bg-green-900 transition disabled:opacity-50 shadow-lg shadow-green-800/20">
                {isAddingBenType ? "Adding..." : "Create Type"}
              </button>
            </div>
          </div>
        </div>
      )}

      {isDisabilityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">New Disability Type</h3>
              <button onClick={() => setIsDisabilityModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Type Name *</label>
                <input autoFocus value={newDisabilityName} onChange={(e) => setNewDisabilityName(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-800/20 focus:bg-white transition" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Description</label>
                <textarea value={newDisabilityDescription} onChange={(e) => setNewDisabilityDescription(e.target.value)} rows={3} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-800/20 focus:bg-white transition resize-none" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50/50 border-t border-gray-100">
              <button type="button" onClick={() => setIsDisabilityModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition">Cancel</button>
              <button type="button" disabled={isAddingDisabilityType || !newDisabilityName.trim()} onClick={handleAddDisabilityType} className="px-6 py-2 text-sm font-bold text-white bg-green-800 rounded-xl hover:bg-green-900 transition disabled:opacity-50 shadow-lg shadow-green-800/20">
                {isAddingDisabilityType ? "Adding..." : "Create Type"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditBeneficiary;
