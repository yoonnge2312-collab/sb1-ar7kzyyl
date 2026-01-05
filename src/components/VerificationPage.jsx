import { useState } from 'react'
import { supabase } from '../supabaseClient'

function VerificationPage() {
  const [cdcNo, setCdcNo] = useState('')
  const [certificateNo, setCertificateNo] = useState('')
  const [passportNo, setPassportNo] = useState('')
  const [email, setEmail] = useState('')
  const [verificationResult, setVerificationResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleVerify = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setVerificationResult(null)

    try {
      const { data: seafarer, error: seafarerError } = await supabase
        .from('seafarers')
        .select('*')
        .eq('cdc_no', cdcNo)
        .eq('certificate_no', certificateNo)
        .eq('passport_no', passportNo)
        .maybeSingle()

      if (seafarerError) {
        throw seafarerError
      }

      if (!seafarer) {
        setError('No seafarer found with the provided credentials.')
        setLoading(false)
        return
      }

      const { data: certificates, error: certificatesError } = await supabase
        .from('certificates')
        .select('*')
        .eq('seafarer_id', seafarer.id)
        .order('date_of_issue', { ascending: false })

      if (certificatesError) {
        throw certificatesError
      }

      setVerificationResult({
        seafarer,
        certificates: certificates || []
      })
    } catch (err) {
      setError('An error occurred during verification. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="header-dark">
        <div className="container">
          Dept. of Marine Administration, Myanmar
        </div>
      </div>

      <div className="main-header">
        <div className="container">
          <h4>Department of Marine Administration</h4>
        </div>
      </div>

      {/* Main Content */}
      <div className="container" style={{ maxWidth: '800px', margin: '30px auto' }}>
        <div className="row">
          <div className="col-md-12">
            <div className="panel">
              <div className="panel-body pt0 pb0">
                {/* Header Section */}
                <div className="form-group bgcolor-default" style={{ padding: '20px', marginBottom: 0 }}>
                  <div className="text-center" style={{ margin: 'auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <img
                          className="img-circle img-bordered-primary"
                          src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/State_seal_of_Myanmar.svg/800px-State_seal_of_Myanmar.svg.png"
                          style={{ width: '120px', margin: 'auto' }}
                          alt="Logo"
                        />
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <h3 className="semibold mt0 mb5">The Republic of the Union of Myanmar</h3>
                        <h4 style={{ margin: '5px 0' }}>Ministry of Transport and Communications</h4>
                        <h4 style={{ margin: '5px 0' }}>Department of Marine Administration</h4>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Info Text */}
                <div className="form-group text-center" style={{ padding: '30px 20px' }}>
                  <p className="text-default" style={{ fontWeight: 'bold' }}>
                    See the following information for requested seafarer verified by Dept of Marine Administration.
                  </p>
                </div>

                {/* Verification Form */}
                {!verificationResult && (
                  <div style={{ padding: '0 20px 20px' }}>
                    <form onSubmit={handleVerify}>
                      <div className="form-group">
                        <label>CDC No</label>
                        <input
                          type="text"
                          className="form-control"
                          value={cdcNo}
                          onChange={(e) => setCdcNo(e.target.value)}
                          placeholder="Crew CDC No"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Certificate No.</label>
                        <input
                          type="text"
                          className="form-control"
                          value={certificateNo}
                          onChange={(e) => setCertificateNo(e.target.value)}
                          placeholder="Certificate No."
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Passport No</label>
                        <input
                          type="text"
                          className="form-control"
                          value={passportNo}
                          onChange={(e) => setPassportNo(e.target.value)}
                          placeholder="Passport No"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Requester's Email</label>
                        <input
                          type="email"
                          className="form-control"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Email address"
                          required
                        />
                        <small style={{ color: '#666', marginTop: '5px', display: 'block' }}>
                          You need to fill your email address for asking verification request.
                          The system will not response directly to your email. We will keep it for tracking purpose only.
                        </small>
                      </div>

                      {error && (
                        <div style={{ color: '#dc3545', marginBottom: '15px', padding: '10px', backgroundColor: '#f8d7da', borderRadius: '4px' }}>
                          {error}
                        </div>
                      )}

                      <div className="text-center">
                        <button type="submit" className="btn btn-success" disabled={loading} style={{ minWidth: '200px' }}>
                          {loading ? 'Verifying...' : 'Verify now'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Verification Result */}
                {verificationResult && (
                  <div style={{ padding: '0 20px 20px' }}>
                    <div className="text-center" style={{ margin: 'auto', maxWidth: '700px' }}>
                      <table style={{ display: 'table', borderCollapse: 'separate', borderSpacing: '2px', borderColor: 'grey', width: '100%', marginBottom: '15px' }}>
                        <tbody style={{ display: 'tableRowGroup', verticalAlign: 'middle', borderColor: 'inherit' }}>
                          <tr>
                            <td style={{ width: '120px', verticalAlign: 'top' }}>
                              {verificationResult.seafarer.photo_url ? (
                                <img
                                  src={verificationResult.seafarer.photo_url}
                                  width="100"
                                  alt="Profile"
                                  style={{ borderRadius: '8px' }}
                                />
                              ) : (
                                <div style={{ width: '100px', height: '120px', backgroundColor: '#ddd', borderRadius: '8px' }}></div>
                              )}
                            </td>
                            <td style={{ width: 'calc(100% - 120px)' }}>
                              <table style={{ display: 'table', width: '100%', borderCollapse: 'separate', borderSpacing: '2px', borderColor: 'grey' }}>
                                <tbody>
                                  <tr>
                                    <td colSpan="4" style={{ background: '#e0e7ff', padding: '8px' }}>
                                      <p className="MsoNormal">
                                        <span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>
                                          {verificationResult.seafarer.full_name}, Passport: {verificationResult.seafarer.passport_no},{' '}
                                          <span className="badge badge-info">Status: {verificationResult.seafarer.status}</span>
                                        </span>
                                      </p>
                                    </td>
                                  </tr>
                                  <tr>
                                    <td style={{ width: '23%', background: '#e0e7ff', padding: '5px' }}>
                                      <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>CDC No.</span></p>
                                    </td>
                                    <td style={{ width: '27%', background: '#e0e7ff', padding: '5px' }}>
                                      <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>Date of Birth</span></p>
                                    </td>
                                    <td style={{ width: '30%', background: '#e0e7ff', padding: '5px' }}>
                                      <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>Certificate No.</span></p>
                                    </td>
                                    <td style={{ width: '20%', background: '#e0e7ff', padding: '5px' }}>
                                      <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>STCW Ref</span></p>
                                    </td>
                                  </tr>
                                  <tr>
                                    <td style={{ width: '23%', background: '#FFFFFF', padding: '5px' }}>
                                      <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>{verificationResult.seafarer.cdc_no}</span></p>
                                    </td>
                                    <td style={{ width: '27%', background: '#FFFFFF', padding: '5px' }}>
                                      <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>
                                        {new Date(verificationResult.seafarer.date_of_birth).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                      </span></p>
                                    </td>
                                    <td style={{ width: '30%', background: '#FFFFFF', padding: '5px' }}>
                                      <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>{verificationResult.seafarer.certificate_no}</span></p>
                                    </td>
                                    <td style={{ width: '20%', background: '#FFFFFF', padding: '5px' }}>
                                      <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>{verificationResult.seafarer.stcw_ref}</span></p>
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </td>
                          </tr>
                        </tbody>
                      </table>

                      {/* Function/Level and Rank/Capacity Table */}
                      {(verificationResult.seafarer.function_level || verificationResult.seafarer.rank_capacity) && (
                        <table style={{ display: 'table', borderCollapse: 'separate', borderSpacing: '2px', borderColor: 'grey', width: '100%', marginBottom: '15px' }}>
                          <tbody style={{ display: 'tableRowGroup', verticalAlign: 'middle', borderColor: 'inherit' }}>
                            <tr>
                              <td style={{ width: '34%', background: '#e0e7ff', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>Function / Level</span></p>
                              </td>
                              <td style={{ width: '66%', background: '#e0e7ff', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>Function Limitation</span></p>
                              </td>
                            </tr>
                            <tr>
                              <td style={{ width: '34%', background: '#FFFFFF', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>{verificationResult.seafarer.function_level}</span></p>
                              </td>
                              <td style={{ width: '66%', background: '#FFFFFF', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>{verificationResult.seafarer.function_limitation}</span></p>
                              </td>
                            </tr>
                            <tr>
                              <td style={{ width: '35%', background: '#e0e7ff', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>Rank / Capacity</span></p>
                              </td>
                              <td style={{ width: '65%', background: '#e0e7ff', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>Capacity Limitation</span></p>
                              </td>
                            </tr>
                            <tr>
                              <td style={{ width: '35%', background: '#FFFFFF', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>{verificationResult.seafarer.rank_capacity}</span></p>
                              </td>
                              <td style={{ width: '65%', background: '#FFFFFF', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>{verificationResult.seafarer.capacity_limitation}</span></p>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      )}

                      {/* Certificates Table */}
                      {verificationResult.certificates.length > 0 && (
                        <table style={{ display: 'table', borderCollapse: 'separate', borderSpacing: '2px', borderColor: 'grey', width: '100%', marginBottom: '15px' }}>
                          <tbody style={{ display: 'tableRowGroup', verticalAlign: 'middle', borderColor: 'inherit' }}>
                            <tr>
                              <td style={{ width: '10%', background: 'gainsboro', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>Type</span></p>
                              </td>
                              <td style={{ width: '50%', background: 'gainsboro', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>Certificate Title</span></p>
                              </td>
                              <td style={{ width: '20%', background: 'gainsboro', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>Date of Issue</span></p>
                              </td>
                              <td style={{ width: '20%', background: 'gainsboro', padding: '5px' }}>
                                <p className="MsoNormal"><span style={{ fontSize: '9pt', fontWeight: 'bold', fontFamily: 'sans-serif', color: 'black' }}>Date of Expiry</span></p>
                              </td>
                            </tr>
                            {verificationResult.certificates.map((cert, index) => (
                              <tr key={cert.id}>
                                <td style={{ width: '10%', background: index % 2 === 0 ? '#FFFFFF' : '#f0f0f0', padding: '5px' }}>
                                  <p className="MsoNormal"><span style={{ fontSize: '8pt', fontFamily: 'sans-serif', color: 'black' }}>{cert.certificate_type}</span></p>
                                </td>
                                <td style={{ width: '50%', background: index % 2 === 0 ? '#FFFFFF' : '#f0f0f0', padding: '5px' }}>
                                  <p className="MsoNormal"><span style={{ fontSize: '8pt', fontFamily: 'sans-serif', color: 'black' }}>{cert.certificate_title}</span></p>
                                </td>
                                <td style={{ width: '20%', background: index % 2 === 0 ? '#FFFFFF' : '#f0f0f0', padding: '5px' }}>
                                  <p className="MsoNormal"><span style={{ fontSize: '8pt', fontFamily: 'sans-serif', color: 'black' }}>
                                    {new Date(cert.date_of_issue).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                  </span></p>
                                </td>
                                <td style={{ width: '20%', background: index % 2 === 0 ? '#FFFFFF' : '#f0f0f0', padding: '5px' }}>
                                  <p className="MsoNormal"><span style={{ fontSize: '8pt', fontFamily: 'sans-serif', color: 'black' }}>
                                    {new Date(cert.date_of_expiry).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                  </span></p>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}

                      <div className="text-center" style={{ marginTop: '20px' }}>
                        <button
                          className="btn btn-primary"
                          onClick={() => {
                            setVerificationResult(null)
                            setCdcNo('')
                            setCertificateNo('')
                            setPassportNo('')
                            setEmail('')
                          }}
                        >
                          Verify Another Seafarer
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="panel-footer">
                <p>
                  <strong>
                    <span className="text-primary">Note: </span>
                    If you have any discrepencies on verification result, we recommend you to send email to{' '}
                    <a href="mailto:certificate@dma.gov.mm">certificate@dma.gov.mm</a> for further clarification and more information.
                  </strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VerificationPage
