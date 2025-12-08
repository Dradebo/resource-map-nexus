"use client";
import { useState } from "react";
import LocationPicker from "@/components/location-picker";

interface FormData {
  name: string;
  location: string;
  description: string;
  website: string;
  email: string;
  phone: string;
  streetAddress: string;
  city: string;
  district: string;
  postalCode: string;
  country: string;
  resourceTypes: string[];
  targetGroups: string[];
  customTargetGroups: string[];
  latitude: number | null;
  longitude: number | null;
  mapAddress: string;
}

export default function RegisterHubPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState<FormData>({
    name: "",
    location: "",
    description: "",
    website: "",
    email: "",
    phone: "",
    streetAddress: "",
    city: "",
    district: "",
    postalCode: "",
    country: "Uganda",
    resourceTypes: [],
    targetGroups: [],
    customTargetGroups: [],
    latitude: null,
    longitude: null,
    mapAddress: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  const totalSteps = 4;

  const resourceTypeOptions = [
    "Training", "Equipment", "Funding", "Networking",
    "Placement", "Software", "Workspace", "Internet Access",
    "Mentorship", "Business Development", "Other"
  ];

  const targetGroupOptions = [
    "Students", "Youth (18-35)", "Women", "Men", "Entrepreneurs", 
    "Startups", "SMEs", "Tech Professionals", "Farmers", "Artisans",
    "Refugees", "PWDs (People with Disabilities)", "Rural Communities",
    "Urban Communities", "Cooperatives", "NGOs", "Researchers"
  ];

  const [customTargetInput, setCustomTargetInput] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleResourceTypeChange = (type: string) => {
    setForm((prev) => {
      const exists = prev.resourceTypes.includes(type);
      return {
        ...prev,
        resourceTypes: exists
          ? prev.resourceTypes.filter((t) => t !== type)
          : [...prev.resourceTypes, type],
      };
    });
  };

  const handleTargetGroupChange = (group: string) => {
    setForm((prev) => {
      const exists = prev.targetGroups.includes(group);
      return {
        ...prev,
        targetGroups: exists
          ? prev.targetGroups.filter((g) => g !== group)
          : [...prev.targetGroups, group],
      };
    });
  };

  const handleAddCustomTargetGroup = () => {
    if (customTargetInput.trim() && !form.customTargetGroups.includes(customTargetInput.trim())) {
      setForm(prev => ({
        ...prev,
        customTargetGroups: [...prev.customTargetGroups, customTargetInput.trim()]
      }));
      setCustomTargetInput("");
    }
  };

  const handleRemoveCustomTargetGroup = (group: string) => {
    setForm(prev => ({
      ...prev,
      customTargetGroups: prev.customTargetGroups.filter(g => g !== group)
    }));
  };

  const handleLocationSelect = (location: { lat: number; lng: number; address?: string }) => {
    setForm(prev => ({
      ...prev,
      latitude: location.lat,
      longitude: location.lng,
      mapAddress: location.address || ""
    }));
  };

  const validateStep = (step: number) => {
    const errors: { [key: string]: string } = {};
    
    switch (step) {
      case 1: // Basic Information
        if (!form.name.trim()) errors.name = "Organization name is required.";
        if (!form.description.trim()) {
          errors.description = "Description is required.";
        } else if (form.description.trim().length < 100) {
          errors.description = `Description must be at least 100 characters long. Currently ${form.description.trim().length} characters.`;
        }
        if (form.targetGroups.length === 0 && form.customTargetGroups.length === 0) {
          errors.targetGroups = "Please select at least one target group or add a custom one.";
        }
        break;
      
      case 2: // Contact Information
        if (!form.website.trim()) {
          errors.website = "Website is required.";
        } else {
          const website = form.website.trim();
          // Allow URLs without protocol and add https:// prefix for validation
          const urlToValidate = website.startsWith('http') ? website : `https://${website}`;
          try {
            new URL(urlToValidate);
          } catch {
            errors.website = "Please enter a valid website URL (e.g., example.com or https://example.com)";
          }
        }
        if (!form.email.trim()) errors.email = "Email is required.";
        else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) errors.email = "Enter a valid email address.";
        if (!form.phone.trim()) errors.phone = "Phone is required.";
        else if (!/^\+?\d[\d\s-]{7,}$/.test(form.phone.trim())) errors.phone = "Enter a valid phone number.";
        break;
      
      case 3: // Location Information
        if (!form.streetAddress.trim()) errors.streetAddress = "Street address is required.";
        if (!form.city.trim()) errors.city = "City is required.";
        if (!form.district.trim()) errors.district = "District is required.";
        if (!form.country.trim()) errors.country = "Country is required.";
        if (!form.latitude || !form.longitude) errors.location = "Please select a location on the map.";
        break;
      
      case 4: // Resources & Services
        if (!form.resourceTypes.length) errors.resourceTypes = "Select at least one resource type.";
        break;
    }
    
    return errors;
  };

  const nextStep = () => {
    const errors = validateStep(currentStep);
    setFieldErrors(errors);
    
    if (Object.keys(errors).length === 0) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const validate = () => {
    let allErrors: { [key: string]: string } = {};
    
    for (let step = 1; step <= totalSteps; step++) {
      const stepErrors = validateStep(step);
      allErrors = { ...allErrors, ...stepErrors };
    }
    
    return allErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess("");
    setError("");
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const fullAddress = `${form.streetAddress}, ${form.city}, ${form.district}${form.postalCode ? ", " + form.postalCode : ""}, ${form.country}`;
    try {
      const res = await fetch("/submit_hub.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          type: form.resourceTypes.join(", "), // Convert array to string
          target_groups: [...form.targetGroups, ...form.customTargetGroups].join(", "), // Combine all target groups
          address: fullAddress,
          streetAddress: form.streetAddress,
          city: form.city,
          district: form.district,
          postalCode: form.postalCode,
          country: form.country,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(data.message || "Your hub has been submitted and is pending approval.");
        setForm({ 
          name: "", 
          location: "", 
          description: "", 
          website: "", 
          email: "", 
          phone: "", 
          streetAddress: "", 
          city: "", 
          district: "", 
          postalCode: "", 
          country: "Uganda", 
          resourceTypes: [], 
          targetGroups: [],
          customTargetGroups: [],
          latitude: null, 
          longitude: null, 
          mapAddress: "" 
        });
        setCustomTargetInput("");
        setFieldErrors({});
        setCurrentStep(1); // Reset to first step
      } else {
        // Handle field-specific errors from backend
        if (data.field) {
          setFieldErrors(prev => ({
            ...prev,
            [data.field]: data.error
          }));
          // Navigate to the step containing the error field
          if (['name', 'description', 'targetGroups'].includes(data.field)) {
            setCurrentStep(1);
          } else if (['website', 'email', 'phone'].includes(data.field)) {
            setCurrentStep(2);
          } else if (['streetAddress', 'city', 'district', 'country', 'location'].includes(data.field)) {
            setCurrentStep(3);
          } else if (['resourceTypes'].includes(data.field)) {
            setCurrentStep(4);
          }
        } else {
          setError(data.error || "Submission failed.");
        }
      }
    } catch (err) {
      console.error(err);
      setError("Submission failed. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const renderProgressBar = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        {[1, 2, 3, 4].map((step) => (
          <div key={step} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                step <= currentStep
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {step}
            </div>
            {step < 4 && (
              <div
                className={`w-16 h-1 mx-2 ${
                  step < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>
      <div className="text-sm text-gray-600 text-center">
        Step {currentStep} of {totalSteps}: {
          currentStep === 1 ? 'Basic Information' :
          currentStep === 2 ? 'Contact Information' :
          currentStep === 3 ? 'Location Information' :
          'Resources & Services'
        }
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block font-semibold">Organization Name *</label>
        <input
          name="name"
          type="text"
          className="w-full border rounded px-3 py-2"
          placeholder="Enter organization name"
          value={form.name}
          onChange={handleChange}
        />
        {fieldErrors.name && <div className="text-red-600 text-sm">{fieldErrors.name}</div>}
      </div>

      <div className="space-y-2">
        <label className="block font-semibold">Description *</label>
        <textarea
          name="description"
          className={`w-full border rounded px-3 py-2 ${
            form.description.trim().length > 0 && form.description.trim().length < 100 
              ? 'border-yellow-400 bg-yellow-50' 
              : form.description.trim().length >= 100 
                ? 'border-green-400 bg-green-50' 
                : ''
          }`}
          rows={4}
          placeholder="Describe your organization and its mission (minimum 100 characters)"
          value={form.description}
          onChange={handleChange}
        />
        <div className="flex justify-between items-center text-sm">
          <div className={`${
            form.description.trim().length < 100 
              ? 'text-yellow-600' 
              : 'text-green-600'
          }`}>
            {form.description.trim().length}/100 characters minimum
          </div>
          {form.description.trim().length >= 100 && (
            <div className="text-green-600 flex items-center">
              <span className="mr-1">✓</span>
              Minimum length reached
            </div>
          )}
        </div>
        {fieldErrors.description && <div className="text-red-600 text-sm">{fieldErrors.description}</div>}
      </div>

      <div className="space-y-4">
        <div>
          <label className="block font-semibold mb-3">Target Groups *</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            {targetGroupOptions.map((group) => (
              <label key={group} className="flex items-center space-x-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.targetGroups.includes(group)}
                  onChange={() => handleTargetGroupChange(group)}
                  className="rounded"
                />
                <span>{group}</span>
              </label>
            ))}
          </div>
          
          {/* Custom Target Groups */}
          <div className="border-t pt-4">
            <label className="block font-medium mb-2 text-sm">Add Custom Target Group</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customTargetInput}
                onChange={(e) => setCustomTargetInput(e.target.value)}
                placeholder="e.g., Rural Women, Tech Startups"
                className="flex-1 border rounded px-3 py-2 text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomTargetGroup();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddCustomTargetGroup}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm"
              >
                Add
              </button>
            </div>
          </div>

          {/* Display Custom Target Groups */}
          {form.customTargetGroups.length > 0 && (
            <div className="mt-3">
              <label className="block font-medium mb-2 text-sm">Custom Target Groups:</label>
              <div className="flex flex-wrap gap-2">
                {form.customTargetGroups.map((group) => (
                  <span
                    key={group}
                    className="inline-flex items-center gap-1 bg-green-100 text-green-800 text-xs px-2 py-1 rounded"
                  >
                    {group}
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomTargetGroup(group)}
                      className="ml-1 text-green-600 hover:text-green-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {fieldErrors.targetGroups && <div className="text-red-600 text-sm mt-2">{fieldErrors.targetGroups}</div>}
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block font-semibold">Website *</label>
        <input
          name="website"
          type="url"
          className="w-full border rounded px-3 py-2"
          placeholder="yourorganization.com or https://yourorganization.com"
          value={form.website}
          onChange={handleChange}
        />
        <div className="text-xs text-gray-500">
          You can enter with or without https:// - we&apos;ll add it automatically if needed
        </div>
        {fieldErrors.website && <div className="text-red-600 text-sm">{fieldErrors.website}</div>}
      </div>

      <div className="space-y-2">
        <label className="block font-semibold">Email *</label>
        <input
          name="email"
          type="email"
          className="w-full border rounded px-3 py-2"
          placeholder="contact@yourorganization.com"
          value={form.email}
          onChange={handleChange}
        />
        {fieldErrors.email && <div className="text-red-600 text-sm">{fieldErrors.email}</div>}
      </div>

      <div className="space-y-2">
        <label className="block font-semibold">Phone *</label>
        <input
          name="phone"
          type="tel"
          className="w-full border rounded px-3 py-2"
          placeholder="+256 123 456 789"
          value={form.phone}
          onChange={handleChange}
        />
        {fieldErrors.phone && <div className="text-red-600 text-sm">{fieldErrors.phone}</div>}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block font-semibold">Street Address *</label>
          <input
            name="streetAddress"
            type="text"
            className="w-full border rounded px-3 py-2"
            placeholder="123 Main Street"
            value={form.streetAddress}
            onChange={handleChange}
          />
          {fieldErrors.streetAddress && <div className="text-red-600 text-sm">{fieldErrors.streetAddress}</div>}
        </div>

        <div className="space-y-2">
          <label className="block font-semibold">City *</label>
          <input
            name="city"
            type="text"
            className="w-full border rounded px-3 py-2"
            placeholder="Kampala"
            value={form.city}
            onChange={handleChange}
          />
          {fieldErrors.city && <div className="text-red-600 text-sm">{fieldErrors.city}</div>}
        </div>

        <div className="space-y-2">
          <label className="block font-semibold">District *</label>
          <input
            name="district"
            type="text"
            className="w-full border rounded px-3 py-2"
            placeholder="Central"
            value={form.district}
            onChange={handleChange}
          />
          {fieldErrors.district && <div className="text-red-600 text-sm">{fieldErrors.district}</div>}
        </div>

        <div className="space-y-2">
          <label className="block font-semibold">Postal Code</label>
          <input
            name="postalCode"
            type="text"
            className="w-full border rounded px-3 py-2"
            placeholder="12345"
            value={form.postalCode}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block font-semibold">Country *</label>
        <input
          name="country"
          type="text"
          className="w-full border rounded px-3 py-2"
          value={form.country}
          onChange={handleChange}
        />
      </div>

      <div className="space-y-2">
        <label className="block font-semibold">Select Location on Map *</label>
        <LocationPicker onLocationSelect={handleLocationSelect} />
        {fieldErrors.location && <div className="text-red-600 text-sm">{fieldErrors.location}</div>}
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block font-semibold">Resource Types *</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {resourceTypeOptions.map((type) => (
            <label key={type} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={form.resourceTypes.includes(type)}
                onChange={() => handleResourceTypeChange(type)}
                className="rounded"
              />
              <span className="text-sm">{type}</span>
            </label>
          ))}
        </div>
        {fieldErrors.resourceTypes && <div className="text-red-600 text-sm">{fieldErrors.resourceTypes}</div>}
      </div>
    </div>
  );

  const renderPreview = () => (
    <div className="bg-gray-50 p-6 rounded-lg space-y-4">
      <h3 className="text-lg font-semibold">Review Your Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <strong>Organization:</strong> {form.name}
        </div>
        <div>
          <strong>Email:</strong> {form.email}
        </div>
        <div>
          <strong>Phone:</strong> {form.phone}
        </div>
        <div>
          <strong>Website:</strong> {form.website}
        </div>
        <div>
          <strong>Location:</strong> {form.city}, {form.district}
        </div>
      </div>
      
      <div>
        <strong>Target Groups:</strong>
        <div className="flex flex-wrap gap-1 mt-1">
          {[...form.targetGroups, ...form.customTargetGroups].map((group) => (
            <span key={group} className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
              {group}
            </span>
          ))}
        </div>
      </div>
      
      <div>
        <strong>Description:</strong>
        <p className="text-sm mt-1">{form.description}</p>
      </div>
      
      <div>
        <strong>Resource Types:</strong>
        <div className="flex flex-wrap gap-1 mt-1">
          {form.resourceTypes.map((type) => (
            <span key={type} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
              {type}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">Register Your Resource Hub</h1>
      
      {renderProgressBar()}

      <form className="space-y-6" onSubmit={handleSubmit}>
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && (
          <div className="space-y-6">
            {renderStep4()}
            {renderPreview()}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <div className="text-sm text-red-600">{error}</div>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-md p-3">
            <div className="text-sm text-green-600">{success}</div>
          </div>
        )}

        <div className="flex justify-between pt-6">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          {currentStep < totalSteps ? (
            <button
              type="button"
              onClick={nextStep}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit Registration"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
