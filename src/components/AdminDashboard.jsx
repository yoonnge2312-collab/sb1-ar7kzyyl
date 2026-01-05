import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

function AdminDashboard() {
  const navigate = useNavigate()
  const [seafarers, setSeafarers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingSeafarer, setEditingSeafarer] = useState(null)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')

  const [formData, setFormData] = useState({
    cdc_no: '',
    certificate_no: '',
    passport_no: '',
    full_name: '',
    date_of_birth: '',
    status: 'VALID',
    stcw_ref: '',
    function_level: '',
    function_limitation: '',
    rank_capacity: '',
    capacity_limitation: '',
    photo_url: ''
  })

  const [certificates, setCertificates] = useState([])
  const [newCert, setNewCert] = useState({
    certificate_type: '',
    certificate_title: '',
    date_of_issue: '',
    date_of_expiry: ''
  })

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('adminLoggedIn')
    if (!isLoggedIn) {
      navigate('/admin')
      return
    }
    loadSeafarers()
  }, [navigate])

  const loadSeafarers = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('seafarers')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error loading seafarers:', error)
    } else {
      setSeafarers(data || [])
    }
    setLoading(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('adminLoggedIn')
    navigate('/admin')
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setPhotoFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result)
        setFormData(prev => ({ ...prev, photo_url: reader.result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCertInputChange = (e) => {
    const { name, value } = e.target
    setNewCert(prev => ({ ...prev, [name]: value }))
  }

  const addCertificate = () => {
    if (newCert.certificate_type && newCert.certificate_title && newCert.date_of_issue && newCert.date_of_expiry) {
      setCertificates([...certificates, { ...newCert, id: Date.now() }])
      setNewCert({
        certificate_type: '',
        certificate_title: '',
        date_of_issue: '',
        date_of_expiry: ''
      })
    }
  }

  const removeCertificate = (id) => {
    setCertificates(certificates.filter(cert => cert.id !== id))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      if (editingSeafarer) {
        const { error: seafarerError } = await supabase
          .from('seafarers')
          .update(formData)
          .eq('id', editingSeafarer.id)

        if (seafarerError) throw seafarerError

        await supabase
          .from('certificates')
          .delete()
          .eq('seafarer_id', editingSeafarer.id)

        for (const cert of certificates) {
          const { error: certError } = await supabase
            .from('certificates')
            .insert({
              seafarer_id: editingSeafarer.id,
              certificate_type: cert.certificate_type,
              certificate_title: cert.certificate_title,
              date_of_issue: cert.date_of_issue,
              date_of_expiry: cert.date_of_expiry
            })

          if (certError) throw certError
        }

        alert('Seafarer updated successfully!')
      } else {
        const { data: seafarerData, error: seafarerError } = await supabase
          .from('seafarers')
          .insert([formData])
          .select()

        if (seafarerError) throw seafarerError

        const seafarerId = seafarerData[0].id

        for (const cert of certificates) {
          const { error: certError } = await supabase
            .from('certificates')
            .insert({
              seafarer_id: seafarerId,
              certificate_type: cert.certificate_type,
              certificate_title: cert.certificate_title,
              date_of_issue: cert.date_of_issue,
              date_of_expiry: cert.date_of_expiry
            })

          if (certError) throw certError
        }

        alert('Seafarer added successfully!')
      }

      resetForm()
      loadSeafarers()
    } catch (error) {
      console.error('Error saving seafarer:', error)
      alert('Error saving seafarer: ' + error.message)
    }
  }

  const handleEdit = async (seafarer) => {
    setEditingSeafarer(seafarer)
    setFormData(seafarer)
    setPhotoPreview(seafarer.photo_url || '')

    const { data: certs, error } = await supabase
      .from('certificates')
      .select('*')
      .eq('seafarer_id', seafarer.id)

    if (!error && certs) {
      setCertificates(certs)
    }

    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this seafarer?')) {
      const { error } = await supabase
        .from('seafarers')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting seafarer:', error)
        alert('Error deleting seafarer')
      } else {
        alert('Seafarer deleted successfully!')
        loadSeafarers()
      }
    }
  }

  const resetForm = () => {
    setFormData({
      cdc_no: '',
      certificate_no: '',
      passport_no: '',
      full_name: '',
      date_of_birth: '',
      status: 'VALID',
      stcw_ref: '',
      function_level: '',
      function_limitation: '',
      rank_capacity: '',
      capacity_limitation: '',
      photo_url: ''
    })
    setCertificates([])
    setEditingSeafarer(null)
    setShowForm(false)
    setPhotoFile(null)
    setPhotoPreview('')
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <div className="header-dark">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Dept. of Marine Administration, Myanmar - Admin Dashboard</span>
          <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '5px 15px' }}>
            Logout
          </button>
        </div>
      </div>

      <div className="admin-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Manage Seafarers</h2>
          {!showForm && (
            <button onClick={() => setShowForm(true)} className="btn btn-success">
              Add New Seafarer
            </button>
          )}
        </div>

        {showForm && (
          <div className="seafarer-card">
            <h3>{editingSeafarer ? 'Edit Seafarer' : 'Add New Seafarer'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label>CDC No *</label>
                  <input
                    type="text"
                    name="cdc_no"
                    className="form-control"
                    value={formData.cdc_no}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Certificate No *</label>
                  <input
                    type="text"
                    name="certificate_no"
                    className="form-control"
                    value={formData.certificate_no}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Passport No *</label>
                  <input
                    type="text"
                    name="passport_no"
                    className="form-control"
                    value={formData.passport_no}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="full_name"
                    className="form-control"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Date of Birth *</label>
                  <input
                    type="date"
                    name="date_of_birth"
                    className="form-control"
                    value={formData.date_of_birth}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Status *</label>
                  <select
                    name="status"
                    className="form-control"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="VALID">VALID</option>
                    <option value="INVALID">INVALID</option>
                    <option value="EXPIRED">EXPIRED</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>STCW Ref</label>
                  <input
                    type="text"
                    name="stcw_ref"
                    className="form-control"
                    value={formData.stcw_ref}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Function Level</label>
                  <input
                    type="text"
                    name="function_level"
                    className="form-control"
                    value={formData.function_level}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Function Limitation</label>
                  <input
                    type="text"
                    name="function_limitation"
                    className="form-control"
                    value={formData.function_limitation}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Rank Capacity</label>
                  <input
                    type="text"
                    name="rank_capacity"
                    className="form-control"
                    value={formData.rank_capacity}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Capacity Limitation</label>
                  <input
                    type="text"
                    name="capacity_limitation"
                    className="form-control"
                    value={formData.capacity_limitation}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={handlePhotoChange}
                  />
                  {photoPreview && (
                    <img src={photoPreview} alt="Preview" className="photo-preview" />
                  )}
                </div>
              </div>

              <hr />
              <h4>Certificates</h4>

              <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
                <h5>Add Certificate</h5>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr auto', gap: '10px', alignItems: 'end' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Type</label>
                    <input
                      type="text"
                      name="certificate_type"
                      className="form-control"
                      value={newCert.certificate_type}
                      onChange={handleCertInputChange}
                      placeholder="e.g., DR-II/4"
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Title</label>
                    <input
                      type="text"
                      name="certificate_title"
                      className="form-control"
                      value={newCert.certificate_title}
                      onChange={handleCertInputChange}
                      placeholder="Certificate Title"
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Issue Date</label>
                    <input
                      type="date"
                      name="date_of_issue"
                      className="form-control"
                      value={newCert.date_of_issue}
                      onChange={handleCertInputChange}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Expiry Date</label>
                    <input
                      type="date"
                      name="date_of_expiry"
                      className="form-control"
                      value={newCert.date_of_expiry}
                      onChange={handleCertInputChange}
                    />
                  </div>

                  <button type="button" onClick={addCertificate} className="btn btn-primary">
                    Add
                  </button>
                </div>
              </div>

              {certificates.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#e9ecef' }}>
                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>Type</th>
                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>Title</th>
                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>Issue Date</th>
                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>Expiry Date</th>
                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {certificates.map((cert) => (
                        <tr key={cert.id}>
                          <td style={{ padding: '8px', border: '1px solid #ddd' }}>{cert.certificate_type}</td>
                          <td style={{ padding: '8px', border: '1px solid #ddd' }}>{cert.certificate_title}</td>
                          <td style={{ padding: '8px', border: '1px solid #ddd' }}>{cert.date_of_issue}</td>
                          <td style={{ padding: '8px', border: '1px solid #ddd' }}>{cert.date_of_expiry}</td>
                          <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => removeCertificate(cert.id)}
                              className="btn btn-danger"
                              style={{ padding: '3px 10px', fontSize: '12px' }}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" className="btn btn-success">
                  {editingSeafarer ? 'Update Seafarer' : 'Save Seafarer'}
                </button>
                <button type="button" onClick={resetForm} className="btn" style={{ backgroundColor: '#6c757d', color: 'white' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {!showForm && (
          <div>
            {loading ? (
              <p>Loading...</p>
            ) : seafarers.length === 0 ? (
              <p>No seafarers found. Add your first seafarer!</p>
            ) : (
              <div style={{ display: 'grid', gap: '15px' }}>
                {seafarers.map((seafarer) => (
                  <div key={seafarer.id} className="seafarer-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div style={{ display: 'flex', gap: '20px' }}>
                        {seafarer.photo_url && (
                          <img src={seafarer.photo_url} alt={seafarer.full_name} style={{ width: '80px', height: '100px', objectFit: 'cover', borderRadius: '4px' }} />
                        )}
                        <div>
                          <h3 style={{ margin: '0 0 10px 0' }}>{seafarer.full_name}</h3>
                          <p style={{ margin: '5px 0' }}><strong>CDC No:</strong> {seafarer.cdc_no}</p>
                          <p style={{ margin: '5px 0' }}><strong>Certificate No:</strong> {seafarer.certificate_no}</p>
                          <p style={{ margin: '5px 0' }}><strong>Passport:</strong> {seafarer.passport_no}</p>
                          <p style={{ margin: '5px 0' }}>
                            <strong>Status:</strong>{' '}
                            <span className="badge badge-info">{seafarer.status}</span>
                          </p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={() => handleEdit(seafarer)} className="btn btn-primary">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(seafarer.id)} className="btn btn-danger">
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard
